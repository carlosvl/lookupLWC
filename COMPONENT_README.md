# Record Lookup Lightning Web Component

A reusable, configurable Lightning Web Component for searching and selecting records from any Salesforce object. Perfect for creating custom lookup and master-detail relationship fields.

## Features

- 🔍 **Smart Search**: Real-time search with debouncing (300ms delay)
- ⚡ **Configurable**: Works with any Salesforce object
- 🎨 **SLDS Compliant**: Uses Salesforce Lightning Design System
- 📱 **Responsive**: Works on desktop and mobile
- ✅ **Validation**: Built-in required field validation
- 🎯 **Minimum Characters**: Configurable minimum search length (default: 3 characters)
- 🔒 **Secure**: Uses `with sharing` in Apex controller
- 🧪 **Tested**: Includes comprehensive Apex test class

## Component Structure

```
force-app/main/default/
├── classes/
│   ├── RecordLookupController.cls          # Apex controller for search
│   ├── RecordLookupController.cls-meta.xml
│   ├── RecordLookupControllerTest.cls      # Test class
│   └── RecordLookupControllerTest.cls-meta.xml
└── lwc/
    ├── recordLookup/                        # Main lookup component
    │   ├── recordLookup.html
    │   ├── recordLookup.js
    │   ├── recordLookup.css
    │   └── recordLookup.js-meta.xml
    └── recordLookupExample/                 # Example usage
        ├── recordLookupExample.html
        ├── recordLookupExample.js
        └── recordLookupExample.js-meta.xml
```

## Usage

### Basic Example

```html
<c-record-lookup
    object-api-name="Account"
    field-api-name="AccountId"
    label="Select Account"
    placeholder="Search for an account..."
    onchange={handleChange}>
</c-record-lookup>
```

### JavaScript Handler

```javascript
handleChange(event) {
    const recordId = event.detail.value;
    const fieldApiName = event.detail.fieldApiName;
    const objectApiName = event.detail.objectApiName;
    
    console.log('Selected Record ID:', recordId);
}
```

## Component Properties

| Property | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `objectApiName` | String | 'Account' | Yes | The API name of the object to search (e.g., 'Account', 'Contact', 'CustomObject__c') |
| `fieldApiName` | String | '' | No | The API name of the lookup/master-detail field that stores the relationship |
| `label` | String | 'Search' | No | The label displayed above the input field |
| `placeholder` | String | 'Search...' | No | Placeholder text shown in the input field |
| `isRequired` | Boolean | false | No | Whether the field is required |
| `disabled` | Boolean | false | No | Whether the field is disabled |
| `maxResults` | Integer | 10 | No | Maximum number of search results to display |
| `minSearchLength` | Integer | 3 | No | Minimum number of characters required before searching |
| `value` | String | null | No | Pre-selected record ID (for programmatic selection) |

## Public Methods

### `@api validate()`
Validates the component and returns `true` if valid, `false` otherwise.

```javascript
const lookup = this.template.querySelector('c-record-lookup');
if (lookup.validate()) {
    // Proceed with form submission
}
```

### `@api getSelectedRecord()`
Returns the selected record object with `id` and `name` properties.

```javascript
const lookup = this.template.querySelector('c-record-lookup');
const record = lookup.getSelectedRecord();
console.log(record.name); // "Acme Corporation"
```

## Events

### `change` Event
Fired when a record is selected or cleared.

**Event Detail:**
```javascript
{
    value: String,           // Selected record ID (null if cleared)
    fieldApiName: String,    // The field API name
    objectApiName: String    // The object API name
}
```

## Examples

### Example 1: Account Lookup with Required Field

```html
<c-record-lookup
    object-api-name="Account"
    field-api-name="AccountId"
    label="Account *"
    placeholder="Search accounts..."
    is-required="true"
    onchange={handleAccountChange}>
</c-record-lookup>
```

### Example 2: Contact Lookup with Custom Max Results

```html
<c-record-lookup
    object-api-name="Contact"
    field-api-name="ContactId"
    label="Contact"
    placeholder="Search contacts..."
    max-results="5"
    min-search-length="2"
    onchange={handleContactChange}>
</c-record-lookup>
```

### Example 3: Custom Object Lookup

```html
<c-record-lookup
    object-api-name="CustomObject__c"
    field-api-name="CustomLookup__c"
    label="Custom Object"
    placeholder="Search custom objects..."
    onchange={handleCustomChange}>
</c-record-lookup>
```

### Example 4: Programmatic Value Setting

```javascript
import { LightningElement } from 'lwc';

export default class MyComponent extends LightningElement {
    accountId = '001XXXXXXXXXXXXXXX';
    
    // The component will automatically load the record by ID
}
```

```html
<c-record-lookup
    object-api-name="Account"
    value={accountId}
    onchange={handleChange}>
</c-record-lookup>
```

## Use Cases

1. **Custom Forms**: Replace standard lookup fields with custom styling
2. **Dynamic Relationships**: Create dynamic lookups based on user input
3. **Multi-Step Wizards**: Collect relationship data across multiple steps
4. **Custom Record Pages**: Build custom UIs with lookup functionality
5. **Lightning App Builder**: Drag-and-drop into any Lightning page

## Features in Detail

### Debounced Search
Search requests are debounced with a 300ms delay to prevent excessive server calls while typing.

### Minimum Character Requirement
By default, users must type at least 3 characters before search begins. This is configurable via `minSearchLength`.

### Clear Selection
Users can clear the selected record by clicking the X icon that appears after selection.

### Loading State
A spinner is displayed while search results are being fetched.

### Error Handling
Errors are displayed below the input field with appropriate messaging.

### Icon Support
Common Salesforce objects (Account, Contact, Lead, etc.) display their standard icons. Custom objects show a generic record icon.

## Deployment

### Deploy to Org

```bash
# Deploy all components
sf project deploy start --source-path force-app/main/default

# Deploy only the lookup component
sf project deploy start --source-path force-app/main/default/lwc/recordLookup --source-path force-app/main/default/classes/RecordLookupController.cls
```

### Run Tests

```bash
# Run all tests
sf apex run test --class-names RecordLookupControllerTest --result-format human --code-coverage

# Run with detailed output
sf apex run test --class-names RecordLookupControllerTest --result-format json --code-coverage --output-dir ./test-results
```

## Security

- The Apex controller uses `with sharing` to enforce sharing rules
- SOQL queries use bind variables to prevent SOQL injection
- Input is sanitized using `String.escapeSingleQuotes()`
- Errors are properly handled and logged

## Browser Support

- Salesforce Lightning Experience
- Salesforce Mobile App
- Experience Cloud (Communities)

## Limitations

- Only searches on the `Name` field
- Returns maximum of 50,000 records (SOQL limit)
- Requires object to have a `Name` field

## Future Enhancements

Potential improvements for future versions:
- Support for searching multiple fields
- Custom field display templates
- Recently viewed records
- Favorite/pinned records
- Multi-select capability
- Integration with recent items API

## License

This component is provided as-is for use in Salesforce orgs.

## Support

For issues or questions, please refer to the Salesforce Developer documentation:
- [Lightning Web Components Dev Guide](https://developer.salesforce.com/docs/component-library/documentation/en/lwc)
- [Apex Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/)

