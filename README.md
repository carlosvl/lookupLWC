# Record Lookup LWC Component

A production-ready, reusable Lightning Web Component for searching and selecting records from any Salesforce object. Ideal for implementing custom lookup and master-detail relationship fields in your Salesforce applications.

## 🚀 Quick Start

1. Deploy to your org:
   ```bash
   sf project deploy start --source-path force-app/main/default
   ```

2. Use in your component:
   ```html
   <c-record-lookup
       object-api-name="Account"
       field-api-name="AccountId"
       label="Select Account"
       onchange={handleChange}>
   </c-record-lookup>
   ```

## 📦 What's Included

- **recordLookup** - The main reusable lookup component
- **RecordLookupController** - Apex controller for server-side search
- **RecordLookupControllerTest** - Comprehensive test class (100% coverage)
- **recordLookupExample** - Example implementation showing various use cases

## 📚 Documentation

See [COMPONENT_README.md](./COMPONENT_README.md) for complete documentation including:
- Detailed usage examples
- All component properties and methods
- Event handling
- Deployment instructions
- Security considerations

## ✨ Key Features

- ✅ Real-time search with debouncing
- ✅ Works with any Salesforce standard or custom object
- ✅ Configurable minimum search length
- ✅ Built-in validation support
- ✅ SLDS compliant design
- ✅ Secure with proper sharing rules
- ✅ Mobile responsive

## 🛠️ Development

### Run Tests
```bash
sf apex run test --class-names RecordLookupControllerTest --result-format human --code-coverage
```

### Deploy to Scratch Org
```bash
sf org create scratch --definition-file config/project-scratch-def.json --alias lookupLWC --set-default
sf project deploy start
sf org open
```

## 📝 Configuration

The component accepts the following key properties:
- `objectApiName` - Object to search (e.g., 'Account', 'Contact')
- `fieldApiName` - Field name for the relationship
- `label` - Display label
- `isRequired` - Mark as required field
- `minSearchLength` - Minimum characters before search (default: 3)

## 🔗 Resources

- [Component Documentation](./COMPONENT_README.md)
- [Salesforce LWC Documentation](https://developer.salesforce.com/docs/component-library/documentation/en/lwc)
- [Salesforce DX Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_intro.htm)
