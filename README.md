# 🔍 Salesforce Reusable Lookup LWC

A highly configurable, production-ready Lightning Web Component for searchable lookup and master-detail relationships in Salesforce.

[![Salesforce API](https://img.shields.io/badge/Salesforce%20API-v64.0-blue.svg)](https://developer.salesforce.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Code Coverage](https://img.shields.io/badge/Coverage-100%25-brightgreen.svg)](./force-app/main/default/classes/RecordLookupControllerTest.cls)

## 🚀 One-Click Deploy

<a href="https://githubsfdeploy.herokuapp.com/app/githubdeploy/carlosvl/lookupLWC">
  <img alt="Deploy to Salesforce" src="https://raw.githubusercontent.com/afawcett/githubsfdeploy/master/deploy.png">
</a>

**Deploy this component directly to your Salesforce org with one click!** No CLI setup required.

> **Note**: This uses the [GitHub Salesforce Deploy Tool](https://githubsfdeploy.herokuapp.com/). You'll be prompted to log in to your Salesforce org and authorize the deployment.

---

## ✨ Features

- 🔎 **Real-time Search**: Debounced search as user types (configurable minimum characters)
- ➕ **Create New Records**: Inline record creation with configurable fields and Record Type support
- ⏳ **Loading Indicators**: Visual feedback with spinners during saves and searches
- 📝 **Auto-Save**: Automatically updates records in Salesforce with intelligent error handling
- 🎨 **SLDS Styling**: Follows Salesforce Lightning Design System
- ♿ **Accessible**: Full keyboard navigation and ARIA support
- 🔒 **Secure**: Apex with `sharing` and SOQL injection prevention
- 🧩 **Reusable**: Works with any Salesforce object via configuration
- 📱 **Responsive**: Works on desktop, tablet, and mobile
- 🔄 **Pre-populated**: Automatically loads existing relationship values
- 🚨 **Smart Error Messages**: Shows detailed validation errors from Salesforce
- ✅ **Tested**: 100% Apex code coverage

## 📸 Demo

![Record Lookup Component](https://via.placeholder.com/800x400?text=Component+Screenshot)

## 🚀 Quick Start

### Prerequisites

- Salesforce CLI (`sf` command)
- A Salesforce org (Sandbox or Developer Edition recommended)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/carlosvl/lookupLWC.git
   cd lookupLWC
   ```

2. **Authenticate with your Salesforce org**
   ```bash
   sf org login web --set-default
   ```

3. **Deploy to your org**
   ```bash
   sf project deploy start
   ```

4. **Assign permissions** (if needed)
   - Ensure users have read access to the objects you want to search
   - No special permissions needed for the component itself

### Alternative: Workbench Deployment (No CLI Required)

If you prefer not to use Salesforce CLI, you can deploy using Workbench:

1. **Download the deployment package**
   - Download `lookupLWC-deploy.zip` from the [latest release](https://github.com/yourusername/lookupLWC/releases) or from the repository root

2. **Login to Workbench**
   - Go to [Workbench](https://workbench.developerforce.com/login.php)
   - Select your environment (Production or Sandbox)
   - Select API Version **64.0** or higher
   - Login with your Salesforce credentials
   - Accept the terms of service

3. **Deploy the package**
   - Navigate to **Migration** → **Deploy**
   - Click **Choose File** and select `lookupLWC-deploy.zip`
   - Check **Rollback On Error**
   - Check **Run All Tests** (optional but recommended)
   - Click **Next**
   - Review the components to be deployed
   - Click **Deploy**

4. **Verify deployment**
   - Wait for the deployment to complete
   - Check that all components deployed successfully
   - You should see:
     - 2 Apex Classes
     - 2 Lightning Component Bundles

**Note**: Workbench is a free community tool and not an official Salesforce product. For more information, visit [Workbench on GitHub](https://github.com/forceworkbench/forceworkbench).

### Quick Configuration

1. Open **Lightning App Builder** for your target page
2. Drag **Record Lookup** component onto the page
3. Configure the properties:
   - **Lookup Object API Name**: `Account` (the object to search in)
   - **Parent Object API Name**: `Opportunity` (the current record's object)
   - **Field API Name**: `AccountId` (the lookup field)
4. Save and activate the page

## 📖 Documentation

### Component Properties

| Property | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `lookupObjectApiName` | String | Yes | `Account` | API name of the object to search (e.g., Contact, CustomObject__c) |
| `parentObjectApiName` | String | No | - | API name of the current record's object (for record pages) |
| `recordId` | String | No | `{!recordId}` | ID of the current record (auto-populated on Record Pages) |
| `fieldApiName` | String | No | - | API name of the lookup/master-detail field |
| `label` | String | No | `Search` | Label displayed above the input |
| `placeholder` | String | No | `Search...` | Placeholder text in the input field |
| `isRequired` | Boolean | No | `false` | Whether the field is required |
| `disabled` | Boolean | No | `false` | Whether the field is disabled |
| `maxResults` | Integer | No | `10` | Maximum number of search results |
| `minSearchLength` | Integer | No | `3` | Minimum characters before searching |
| `allowCreate` | Boolean | No | `false` | Whether to show "Create New" option in dropdown |
| `createFields` | String | No | - | Comma-separated field API names for create form (e.g., "Name,Phone,Industry") |
| `recordTypeId` | String | No | - | Record Type ID to use when creating new records |

### Usage Examples

#### Example 1: Account Lookup on Opportunity

```xml
<c-record-lookup
    lookup-object-api-name="Account"
    parent-object-api-name="Opportunity"
    field-api-name="AccountId"
    label="Account"
    placeholder="Search accounts..."
    is-required="true">
</c-record-lookup>
```

#### Example 2: Contact Lookup

```xml
<c-record-lookup
    lookup-object-api-name="Contact"
    field-api-name="ContactId"
    label="Contact"
    max-results="5"
    min-search-length="2">
</c-record-lookup>
```

#### Example 3: Custom Object Lookup

```xml
<c-record-lookup
    lookup-object-api-name="CustomObject__c"
    parent-object-api-name="Case"
    field-api-name="CustomLookup__c"
    label="Custom Lookup">
</c-record-lookup>
```

#### Example 4: Lookup with Create New Functionality

```xml
<c-record-lookup
    lookup-object-api-name="Account"
    parent-object-api-name="Opportunity"
    field-api-name="AccountId"
    label="Account"
    allow-create="true"
    create-fields="Name,Phone,Industry,Type"
    record-type-id="012000000000000AAA">
</c-record-lookup>
```

#### Example 5: Contact Lookup with Inline Creation

```xml
<c-record-lookup
    lookup-object-api-name="Contact"
    field-api-name="ContactId"
    label="Contact"
    allow-create="true"
    create-fields="FirstName,LastName,Email,Phone,Title">
</c-record-lookup>
```

### Handling Events

The component dispatches a `change` event when a record is selected or cleared:

```javascript
handleLookupChange(event) {
    const selectedRecordId = event.detail.value;
    const fieldApiName = event.detail.fieldApiName;
    const objectApiName = event.detail.lookupObjectApiName;
    
    console.log('Selected:', selectedRecordId);
}
```

## 🏗️ Architecture

### Component Structure

```
force-app/main/default/
├── classes/
│   ├── RecordLookupController.cls          # Apex controller
│   ├── RecordLookupControllerTest.cls      # Test class (100% coverage)
│   └── *.cls-meta.xml
└── lwc/
    ├── recordLookup/                        # Main component
    │   ├── recordLookup.html                # Template
    │   ├── recordLookup.js                  # Controller
    │   ├── recordLookup.css                 # Styles
    │   └── recordLookup.js-meta.xml         # Metadata
    └── recordLookupExample/                 # Example component
        └── ...
```

### Data Flow

```
User Input → Debounce (300ms) → Apex Controller → SOQL Query → Results
                                      ↓
Selected Record → Lightning Data Service → Update Record → Database
```

### Security Model

1. **Apex Sharing**: Uses `with sharing` keyword
2. **SOQL Injection Prevention**: `String.escapeSingleQuotes()`
3. **Field-Level Security**: Respects user permissions
4. **Object-Level Security**: Standard Salesforce security applies

## 🔧 Development

### Local Development Setup

1. **Clone and setup**
   ```bash
   git clone https://github.com/yourusername/lookupLWC.git
   cd lookupLWC
   npm install
   ```

2. **Enable Dev Hub** (if not already enabled)
   ```bash
   sf org login web --set-default-dev-hub
   ```

3. **Create scratch org**
   ```bash
   sf org create scratch --definition-file config/project-scratch-def.json --alias lookup-dev
   sf project deploy start
   sf org open
   ```

### Running Tests

```bash
# Run Apex tests
sf apex run test --test-level RunLocalTests --result-format human

# Run specific test class
sf apex run test --class-names RecordLookupControllerTest --result-format human

# Check code coverage
sf apex get test --test-run-id YOUR_TEST_RUN_ID --code-coverage
```

### Debugging

Enable debug logging in the component:
```javascript
// Set in connectedCallback or any method
console.log('🔧 Component Connected - Property Values:', {
    lookupObjectApiName: this.lookupObjectApiName,
    // ... other properties
});
```

## 🐛 Troubleshooting

### Component not showing search results

**Issue**: Dropdown appears empty when typing

**Solution**: 
- Check browser console for errors
- Verify user has read access to the lookup object
- Ensure `lookupObjectApiName` is spelled correctly
- Check that records exist matching your search term

### Changes not saving

**Issue**: Selections don't persist after page reload

**Solution**:
- Verify `fieldApiName` is correct
- Ensure user has edit access to the field
- Check that you're on a Record Page (component needs `recordId`)
- Verify field is not read-only in the page layout

### Existing values not loading

**Issue**: Current lookup value doesn't display on page load

**Solution**:
- Ensure `parentObjectApiName` is configured correctly
- Verify `fieldApiName` matches the actual field API name
- Check that the field contains a valid record ID
- Clear browser cache and hard refresh (Cmd+Shift+R / Ctrl+Shift+R)

### Property override issue

**Issue**: `objectApiName` is being set to the wrong value

**Solution**: Use `lookupObjectApiName` instead of `objectApiName`. The latter is automatically overridden by Salesforce on Record Pages.

See [JOURNEY.md](./JOURNEY.md) for detailed troubleshooting steps.

## 📚 Additional Resources

- **[Development Journey](./JOURNEY.md)**: Detailed walkthrough of development and troubleshooting
- **[Contributing Guide](./CONTRIBUTING.md)**: How to contribute to this project
- **[Component Documentation](./COMPONENT_README.md)**: Technical deep-dive

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Lightning Web Components](https://developer.salesforce.com/docs/component-library/documentation/en/lwc)
- Styled with [Salesforce Lightning Design System](https://www.lightningdesignsystem.com/)
- Inspired by the Salesforce community

## 📧 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/lookupLWC/issues)
- **Questions**: [Salesforce Stack Exchange](https://salesforce.stackexchange.com/)
- **Documentation**: [Salesforce Developers](https://developer.salesforce.com/)

## 🗺️ Roadmap

- [x] ~~"Create New" inline functionality~~ ✅ **Completed**
- [x] ~~Record Type support for creation~~ ✅ **Completed**
- [x] ~~Loading indicators~~ ✅ **Completed**
- [x] ~~Enhanced error messages~~ ✅ **Completed**
- [ ] Multi-select support
- [ ] Recently viewed records
- [ ] Custom filtering options
- [ ] Configurable display fields
- [ ] Advanced keyboard shortcuts
- [ ] Field Sets support for dynamic forms
- [ ] Mobile optimization
- [ ] Dark mode support

## 📊 Stats

- **Lines of Code**: ~1,800
- **Test Coverage**: 100%
- **Components**: 2 (main + example)
- **Apex Classes**: 2 (controller + test)
- **Supported Objects**: Unlimited
- **Configuration Properties**: 13
- **Salesforce API**: v64.0

---

**Made with ❤️ for the Salesforce Community**

*Star ⭐ this repo if you find it useful!*
