# Development Journey: Building a Reusable Lookup LWC

This document chronicles the development process of creating a reusable Lightning Web Component for lookup/master-detail relationships in Salesforce, including all the challenges faced and solutions implemented.

## Table of Contents
- [Initial Requirements](#initial-requirements)
- [Architecture Decisions](#architecture-decisions)
- [Implementation Steps](#implementation-steps)
- [Challenges & Solutions](#challenges--solutions)
- [Key Learnings](#key-learnings)

---

## Initial Requirements

The goal was to create a Lightning Web Component that:
- Acts as a searchable lookup field for any Salesforce object
- Works with both lookup and master-detail relationships
- Searches records by name as the user types (min 3 characters)
- Is fully configurable via properties
- Automatically loads existing relationship values on record pages
- Saves changes directly to the database

---

## Architecture Decisions

### Component Structure
```
lookupLWC/
├── force-app/main/default/
│   ├── classes/
│   │   ├── RecordLookupController.cls          # Apex controller for server-side logic
│   │   ├── RecordLookupControllerTest.cls      # Test class (100% coverage)
│   │   └── *.cls-meta.xml
│   └── lwc/
│       ├── recordLookup/                        # Main reusable component
│       │   ├── recordLookup.html
│       │   ├── recordLookup.js
│       │   ├── recordLookup.css
│       │   └── recordLookup.js-meta.xml
│       └── recordLookupExample/                 # Example usage component
│           ├── recordLookupExample.html
│           ├── recordLookupExample.js
│           └── recordLookupExample.js-meta.xml
```

### Technology Stack
- **Lightning Web Components (LWC)**: Modern framework for UI components
- **Apex**: Server-side logic for SOQL queries with security enforcement
- **Lightning Data Service**: For reading and updating records
- **SLDS (Salesforce Lightning Design System)**: For consistent styling

---

## Implementation Steps

### 1. Project Initialization
```bash
sf project generate --name lookupLWC
git init
```

**Challenge**: The CLI created a subdirectory instead of initializing in the current folder.

**Solution**: Moved all files from the subdirectory to the project root.

### 2. Apex Controller Development

Created `RecordLookupController.cls` with:
- **`searchRecords`**: Dynamic SOQL search with SOQL injection prevention
- **`getRecordById`**: Retrieve a single record by ID
- **Security**: Used `with sharing` and `String.escapeSingleQuotes()`
- **Error Handling**: Try-catch blocks with `AuraHandledException`

```apex
@AuraEnabled(cacheable=true)
public static List<LookupResult> searchRecords(
    String searchTerm,
    String objectApiName,
    Integer limitResults
) {
    // SOQL injection prevention
    String escapedSearchTerm = String.escapeSingleQuotes(searchTerm);
    String escapedObjectName = String.escapeSingleQuotes(objectApiName);
    
    String query = 'SELECT Id, Name FROM ' + escapedObjectName + 
                   ' WHERE Name LIKE \'%' + escapedSearchTerm + '%\' ' +
                   'ORDER BY Name LIMIT ' + limitResults;
    
    // Implementation...
}
```

### 3. LWC Component Development

**Key Features Implemented**:
- Debounced search (300ms delay)
- Dropdown with search results
- Keyboard navigation support
- Loading states
- Error handling
- Accessibility (ARIA labels)

### 4. Metadata Configuration

Initially configured for multiple targets:
```xml
<targets>
    <target>lightning__AppPage</target>
    <target>lightning__RecordPage</target>
    <target>lightning__HomePage</target>
    <target>lightningCommunity__Page</target>
    <target>lightningCommunity__Default</target>
</targets>
```

**Challenge**: Deployment failed with:
```
Error: The 'property' tag isn't supported for lightningCommunity__Page
```

**Solution**: Removed Community targets from the `targetConfig` that defines properties. Components can still be used in Communities, but properties won't be configurable via drag-and-drop.

---

## Challenges & Solutions

### Challenge 1: Existing Relationship Not Rendering

**Problem**: When placing the component on a record page with an existing lookup value, the relationship wasn't displaying.

**Debugging Steps**:
1. Added extensive console logging to the `@wire(getRecord)` adapter
2. Logged all property values in `connectedCallback`
3. Traced the flow from wire adapter → `loadRecordById` → Apex

**Discovery**: Console showed:
```javascript
📞 loadRecordById called: {
  recordId: '001B000001Th8GbIAJ',
  objectApiName: 'StnryAssetEnvrSrc'  // ❌ WRONG!
}
```

The `objectApiName` was incorrectly set to the **parent object** instead of the **lookup object** (Account).

### Challenge 2: Framework Property Override

**Root Cause**: Salesforce's Lightning framework **automatically overrides** the `objectApiName` property on Record Pages! This is built-in behavior to help components know what object they're on.

**Evidence**:
```javascript
// User configured in App Builder:
lookupObjectApiName: "Account"

// But at runtime:
objectApiName: "StnryAssetEnvrSrc"  // Auto-set by framework!
```

**Solution**: 
1. Created a new property `lookupObjectApiName` that won't be overridden
2. Kept `objectApiName` for backward compatibility (marked as DEPRECATED)
3. Added computed property `effectiveLookupObjectApiName` that prefers the new property:

```javascript
get effectiveLookupObjectApiName() {
    return this.lookupObjectApiName || this.objectApiName || 'Account';
}
```

4. Updated all internal references to use `effectiveLookupObjectApiName`

**Metadata Update**:
```xml
<property name="lookupObjectApiName" type="String" default="Account" 
    label="Lookup Object API Name" required="true"/>
<property name="objectApiName" type="String" 
    label="[DEPRECATED] Use Lookup Object API Name instead" required="false"/>
```

### Challenge 3: Changes Not Persisting

**Problem**: Clearing the lookup field (clicking the X) or selecting a new record didn't save to the database. After page reload, old values returned.

**Root Cause**: The component was only dispatching events but not actually updating the Salesforce record.

**Solution**: 
1. Imported `updateRecord` from Lightning Data Service
2. Created `updateRecordField()` method using LDS API
3. Called it in both `handleSelect()` and `handleClear()` methods
4. Added toast notifications for user feedback

```javascript
updateRecordField(value) {
    const fields = {};
    fields['Id'] = this.recordId;
    fields[this.fieldApiName] = value;
    
    const recordInput = { fields };
    
    updateRecord(recordInput)
        .then(() => {
            this.showToast('Success', 'Record updated successfully', 'success');
        })
        .catch(error => {
            this.showToast('Error', this.getErrorMessage(error), 'error');
        });
}
```

### Challenge 4: Deployment Protection

**Problem**: Attempted to rename/remove the `objectApiName` property, but deployment failed:
```
Error: You can't remove the property tag named 'objectApiName'. 
The component is in use on a Lightning page.
```

**Solution**: Kept both properties during the transition period:
- New: `lookupObjectApiName` (active)
- Old: `objectApiName` (deprecated but maintained for compatibility)

This allows existing implementations to continue working while new implementations use the correct property.

---

## Key Learnings

### 1. **Framework Behavior Awareness**
Lightning framework has built-in behaviors (like auto-setting `objectApiName`) that can conflict with custom implementations. Always test components in their actual deployment context.

### 2. **Defensive Debugging**
Adding comprehensive logging early in development saves hours of troubleshooting:
```javascript
console.log('🔧 Component Connected - Property Values:', {
    lookupObjectApiName: this.lookupObjectApiName,
    objectApiName: this.objectApiName,
    effectiveLookupObjectApiName: this.effectiveLookupObjectApiName,
    // ... all relevant properties
});
```

### 3. **Wire Adapter Lifecycle**
Understanding when `@wire` adapters fire and what data they provide is crucial:
- Initial load: `data` is undefined
- After load: `data` contains record fields
- Track `_initialLoadComplete` to prevent infinite loops

### 4. **Property Naming Matters**
Avoid generic names like `objectApiName` that might conflict with framework conventions. Use more specific names like `lookupObjectApiName`.

### 5. **LDS for Data Operations**
Lightning Data Service (`updateRecord`, `getRecord`) provides:
- Automatic cache management
- Optimistic UI updates
- Conflict resolution
- Error handling

Always prefer LDS over imperative Apex when working with record data.

### 6. **Backward Compatibility**
When making breaking changes to deployed components:
- Keep old properties with deprecation warnings
- Provide migration path for existing users
- Document the changes clearly

### 7. **Security First**
Always implement security measures:
- Use `with sharing` in Apex
- Escape user input with `String.escapeSingleQuotes()`
- Use parameterized queries when possible
- Validate all inputs

### 8. **Test Coverage**
Maintain 100% Apex test coverage for deployments:
```apex
@isTest
private class RecordLookupControllerTest {
    @testSetup
    static void setup() {
        // Create test data
    }
    
    @isTest
    static void testSearchRecords() {
        // Test implementation
    }
}
```

---

## Best Practices Established

### Code Organization
1. **Separation of Concerns**: Apex for business logic, LWC for presentation
2. **Reusability**: Component accepts configuration via properties
3. **Documentation**: Inline comments and descriptive variable names
4. **Error Handling**: Try-catch blocks with user-friendly messages

### User Experience
1. **Debouncing**: Prevent excessive server calls
2. **Loading States**: Show spinners during async operations
3. **Feedback**: Toast notifications for success/error
4. **Accessibility**: ARIA labels, keyboard navigation

### Development Workflow
1. **Version Control**: Git for source control
2. **Incremental Deployment**: Deploy and test frequently
3. **Console Logging**: Strategic logging for debugging
4. **Documentation**: README and journey documentation

---

### Challenge 5: Create New Record Functionality

**Requirement**: Users needed the ability to create new records directly from the lookup component without leaving the page.

**Implementation**:
1. Added `allowCreate` property to enable/disable the feature
2. Added `createFields` property for comma-separated field list
3. Added `recordTypeId` property for record type specification
4. Created modal using `lightning-record-edit-form` for native Salesforce UX
5. Dynamically rendered fields based on configuration

```javascript
@api allowCreate = false;
@api createFields = '';
@api recordTypeId;

get createFieldsList() {
    if (!this.createFields || this.createFields.trim() === '') {
        return [];
    }
    return this.createFields.split(',')
        .map(field => field.trim())
        .filter(field => field !== '');
}
```

**Modal Implementation**:
```html
<lightning-record-edit-form
    object-api-name={effectiveLookupObjectApiName}
    record-type-id={recordTypeId}
    onsuccess={handleRecordCreated}
    onerror={handleRecordError}>
    
    <template for:each={createFieldsList} for:item="fieldName">
        <lightning-input-field 
            key={fieldName}
            field-name={fieldName}>
        </lightning-input-field>
    </template>
</lightning-record-edit-form>
```

**Features Added**:
- ✅ "New [Object]" button at top of dropdown
- ✅ Modal form with loading spinner
- ✅ Automatic selection of newly created record
- ✅ Automatic field update on parent record
- ✅ Toast notifications for success/error
- ✅ Record Type support

### Challenge 6: Loading Indicator During Save

**Problem**: Users had no visual feedback during record creation, which could take several seconds. This led to confusion about whether the form was processing.

**Solution**:
1. Added `isSavingNewRecord` state variable
2. Hooked into form's `onsubmit` event
3. Created spinner overlay in modal
4. Disabled form fields and buttons during save
5. Changed button text to "Saving..."

```javascript
handleFormSubmit() {
    console.log('📝 Form submitted, starting save...');
    this.isSavingNewRecord = true;
}

handleRecordCreated(event) {
    this.isSavingNewRecord = false; // Reset state
    // ... rest of logic
}
```

**HTML with Spinner**:
```html
<template if:true={isSavingNewRecord}>
    <div class="slds-spinner_container">
        <div role="status" class="slds-spinner slds-spinner_medium">
            <span class="slds-assistive-text">Creating record...</span>
            <div class="slds-spinner__dot-a"></div>
            <div class="slds-spinner__dot-b"></div>
        </div>
    </div>
</template>
```

### Challenge 7: RecordId Visibility and Configuration

**Problem**: The `recordId` property (needed for automatic field updates) was invisible in Lightning App Builder, making it difficult to diagnose why updates weren't working.

**Solution**:
1. Split `targetConfig` into separate configurations for Record Pages vs App/Home Pages
2. Made `recordId` visible only on Record Pages where it's relevant
3. Set default value to `{!recordId}` for automatic population
4. Added comprehensive logging to show when auto-update is enabled/disabled

```xml
<targetConfig targets="lightning__RecordPage">
    <property name="recordId" type="String" default="{!recordId}" 
        label="Record ID" 
        description="The ID of the current record. Auto-populated on Record Pages."/>
</targetConfig>
```

**Enhanced Logging**:
```javascript
connectedCallback() {
    // Log field update capability
    if (this.recordId && this.fieldApiName && this.parentObjectApiName) {
        console.log('✅ Field auto-update is ENABLED');
    } else {
        console.log('⚠️ Field auto-update is DISABLED - missing:', {
            recordId: this.recordId ? '✓' : '✗ MISSING',
            fieldApiName: this.fieldApiName ? '✓' : '✗ MISSING',
            parentObjectApiName: this.parentObjectApiName ? '✓' : '✗ MISSING'
        });
    }
}
```

### Challenge 8: Validation Error Messages

**Problem**: When record updates failed due to validation rules, users only saw generic errors like "An error occurred while trying to update the record." This was confusing because:
- They didn't know WHY it failed
- They couldn't tell if the record was created (in create scenarios)
- The actual Salesforce validation message was hidden

**Example Error Structure**:
```json
{
  "message": "An error occurred...",
  "output": {
    "fieldErrors": {
      "AccountNameId": [{
        "errorCode": "INVALID_TYPE_FOR_OPERATION",
        "message": "Select a parent company account name or a company that is part of the parent company hierarchy."
      }]
    }
  }
}
```

**Solution**: Enhanced `getErrorMessage()` to extract field-specific validation errors:

```javascript
getErrorMessage(error) {
    // Try to get field-specific error first (most detailed)
    if (error.body?.output?.fieldErrors) {
        const fieldNames = Object.keys(error.body.output.fieldErrors);
        if (fieldNames.length > 0) {
            const firstFieldError = error.body.output.fieldErrors[fieldNames[0]];
            if (firstFieldError && firstFieldError[0]?.message) {
                return firstFieldError[0].message;
            }
        }
    }
    
    // Try page-level errors
    if (error.body?.output?.errors && error.body.output.errors.length > 0) {
        return error.body.output.errors[0].message;
    }
    
    // Fall back to general message
    if (error.body?.message) {
        return error.body.message;
    }
    
    return 'An unknown error occurred';
}
```

**Result**:
- **Before**: "An error occurred while trying to update the record."
- **After**: "Select a parent company account name or a company that is part of the parent company hierarchy."

**UX Improvement**:
Changed error toast from "error" (red) to "warning" (yellow) for create scenarios:
```javascript
this.showToast('Warning', 
    `Record created but could not update field: ${errorMessage}`, 
    'warning');
```

This makes it clear that:
1. ✅ The record WAS created successfully
2. ⚠️ But the field update failed (with specific reason)
3. 💡 User knows exactly what to fix

### Challenge 9: Enhanced Error Logging for Debugging

**Problem**: Generic error objects didn't provide enough information to diagnose issues in production.

**Solution**: Added comprehensive error logging with JSON serialization:

```javascript
.catch(error => {
    console.error('❌ Error updating parent record field - Full Error:', error);
    console.error('❌ Error.body:', error.body);
    console.error('❌ Error.body stringified:', JSON.stringify(error.body, null, 2));
    console.error('❌ Error details:', {
        error: error,
        errorType: typeof error,
        errorKeys: Object.keys(error),
        errorBody: error.body,
        errorBodyKeys: error.body ? Object.keys(error.body) : 'no body',
        errorMessage: error.message,
        errorBodyMessage: error.body?.message,
        errorBodyOutput: error.body?.output,
        errorBodyFieldErrors: error.body?.output?.fieldErrors,
        errorBodyErrors: error.body?.output?.errors,
        statusCode: error.statusCode,
        status: error.status,
        recordInput: recordInput
    });
});
```

This helped identify:
- Exact field causing errors
- Validation rule messages
- Field-level security issues
- Required field problems

---

## Future Enhancements

Potential improvements for future iterations:

1. **Recently Viewed**: Show recently accessed records
2. **Custom Filtering**: Allow additional SOQL filters
3. **Multi-Select**: Support selecting multiple records
4. **Custom Display**: Configure which fields to show in results
5. **Icons**: Dynamic icons based on object type
6. **Pagination**: Handle large result sets
7. **Field Sets**: Support Salesforce Field Sets instead of comma-separated lists
8. **Relationship Fields**: Support for relationship field searches (e.g., Account.Owner.Name)

---

## Conclusion

Building this reusable lookup component taught valuable lessons about:
- Lightning framework internals and behavior
- The importance of thorough debugging
- Balancing flexibility with simplicity
- Writing maintainable, well-documented code
- User experience design (loading states, error messages, inline creation)
- Error handling and validation (extracting meaningful messages from complex error objects)

The key to success was:
1. **Understanding the problem** through careful debugging
2. **Finding the root cause** (framework property override, validation rules)
3. **Implementing a clean solution** (new property names, enhanced error handling)
4. **Maintaining compatibility** (keeping deprecated properties)
5. **Listening to user feedback** (adding create functionality, loading indicators)
6. **Documenting everything** for future developers

### Major Milestones

**Phase 1 - Core Functionality**:
- ✅ Basic lookup and search
- ✅ Auto-save to database
- ✅ Loading existing values
- ✅ 100% test coverage

**Phase 2 - Property Management**:
- ✅ Resolved framework property override issue
- ✅ Cleaned up deprecated properties
- ✅ Made recordId visible and configurable

**Phase 3 - Feature Expansion** (This Sprint):
- ✅ **Create New** functionality with modal form
- ✅ **Record Type** support for creation
- ✅ **Loading indicators** for better UX
- ✅ **Enhanced error messages** showing actual validation errors
- ✅ **Comprehensive error logging** for debugging

This component now serves as a production-ready, feature-rich solution for any Salesforce lookup use case, including inline record creation!

---

## Resources

- [Lightning Web Components Dev Guide](https://developer.salesforce.com/docs/component-library/documentation/en/lwc)
- [Lightning Data Service](https://developer.salesforce.com/docs/component-library/documentation/en/lwc/lwc.data_ui_api)
- [Lightning Record Edit Form](https://developer.salesforce.com/docs/component-library/bundle/lightning-record-edit-form)
- [SLDS Components](https://www.lightningdesignsystem.com/components/overview/)
- [Apex Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/)

---

**Last Updated**: October 18, 2025  
**Component Version**: 2.0.0 (with Create New functionality)
**Salesforce API Version**: 64.0

