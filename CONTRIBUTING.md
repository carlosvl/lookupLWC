# Contributing to Reusable Lookup LWC

First off, thank you for considering contributing to this project! 🎉

The following is a set of guidelines for contributing to the Reusable Lookup LWC. These are mostly guidelines, not rules. Use your best judgment, and feel free to propose changes to this document in a pull request.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Testing Requirements](#testing-requirements)

## Code of Conduct

This project and everyone participating in it is governed by our commitment to providing a welcoming and inspiring community for all. Please be respectful and constructive in your interactions.

### Our Standards

- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples**
- **Describe the behavior you observed and what you expected**
- **Include screenshots if relevant**
- **Specify Salesforce API version and org type**

**Bug Report Template:**
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
- Salesforce API Version: [e.g., v64.0]
- Org Type: [e.g., Developer Edition, Sandbox]
- Browser: [e.g., Chrome, Firefox]

**Additional context**
Any other context about the problem.
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Use a clear and descriptive title**
- **Provide a detailed description of the suggested enhancement**
- **Explain why this enhancement would be useful**
- **List examples of how the feature would be used**

**Enhancement Request Template:**
```markdown
**Is your feature request related to a problem?**
A clear description of what the problem is.

**Describe the solution you'd like**
A clear description of what you want to happen.

**Describe alternatives you've considered**
Any alternative solutions or features you've considered.

**Additional context**
Any other context or screenshots about the feature request.
```

### Your First Code Contribution

Unsure where to begin? You can start by looking for issues tagged with:

- `good-first-issue` - Simple issues for beginners
- `help-wanted` - Issues where we need community help
- `documentation` - Documentation improvements

## Development Setup

### Prerequisites

- Salesforce CLI installed (`sf` command)
- Git
- A Salesforce Developer Edition org or Sandbox
- Node.js (for local linting, optional)

### Setup Steps

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/YOUR-USERNAME/lookupLWC.git
   cd lookupLWC
   ```

2. **Authenticate with your dev org**
   ```bash
   sf org login web --set-default --alias lookup-dev
   ```

3. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Deploy to your org**
   ```bash
   sf project deploy start
   ```

5. **Make your changes**
   - Edit files in `force-app/main/default/`
   - Test thoroughly in your org

6. **Deploy and test**
   ```bash
   sf project deploy start --source-dir force-app/main/default
   ```

## Pull Request Process

1. **Update documentation**
   - Update README.md if you've added features
   - Update JOURNEY.md if you've solved interesting problems
   - Add JSDoc comments to any new methods

2. **Ensure tests pass**
   - All Apex tests must pass
   - Maintain 100% code coverage
   - Test manually in a Salesforce org

3. **Update the changelog**
   - Add a note about your changes to CHANGELOG.md (if it exists)

4. **Create the Pull Request**
   - Use a clear title and description
   - Reference any related issues
   - Include screenshots for UI changes

5. **Wait for review**
   - A maintainer will review your PR
   - Address any feedback
   - Once approved, your PR will be merged!

### Pull Request Template

```markdown
**Description**
Brief description of changes.

**Related Issue**
Fixes #(issue number)

**Type of Change**
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

**Testing**
- [ ] Tested in Developer Edition org
- [ ] All Apex tests pass
- [ ] Code coverage maintained at 100%
- [ ] Manual testing completed

**Screenshots**
If applicable, add screenshots.

**Checklist**
- [ ] My code follows the style guidelines
- [ ] I have commented my code where needed
- [ ] I have updated the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix/feature works
```

## Coding Standards

### Apex Standards

```apex
// Use descriptive names
public static List<LookupResult> searchRecords() { }

// Always use sharing
public with sharing class RecordLookupController { }

// Document public methods
/**
 * Search for records matching the search term
 * @param searchTerm The text to search for
 * @param objectApiName The API name of the object to search
 * @return List of matching records
 */
@AuraEnabled(cacheable=true)
public static List<LookupResult> searchRecords(
    String searchTerm,
    String objectApiName
) { }

// Handle errors gracefully
try {
    // Logic here
} catch (Exception e) {
    throw new AuraHandledException('Error: ' + e.getMessage());
}

// Prevent SOQL injection
String escapedTerm = String.escapeSingleQuotes(searchTerm);
```

### JavaScript Standards

```javascript
// Use JSDoc comments
/**
 * Handle record selection
 * @param {Event} event - The selection event
 */
handleSelect(event) { }

// Use descriptive variable names
const selectedRecordId = event.detail.recordId;

// Use const/let, not var
const records = [];
let isLoading = false;

// Add helpful debug logging
console.log('🔧 Component Connected:', this.recordId);

// Handle errors
try {
    // Logic
} catch (error) {
    console.error('Error:', error);
    this.showToast('Error', error.message, 'error');
}
```

### CSS Standards

```css
/* Use SLDS utilities when possible */
.slds-form-element
.slds-combobox

/* Use BEM naming for custom styles */
.c-record-lookup__dropdown { }
.c-record-lookup__item--selected { }

/* Add comments for complex styles */
/* Ensure dropdown appears above other elements */
.c-record-lookup__dropdown {
    z-index: 9999;
}
```

## Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(lookup): add support for multi-select

- Users can now select multiple records
- Added checkbox UI for each result
- Dispatches array of IDs in change event

Closes #123
```

```bash
fix(apex): prevent SOQL injection in search

- Escape all user input with String.escapeSingleQuotes()
- Add validation for object API names
- Update tests to cover edge cases
```

```bash
docs(readme): update installation instructions

- Add prerequisites section
- Include troubleshooting steps
- Fix broken links
```

## Testing Requirements

### Apex Testing

- **100% code coverage required**
- Test positive and negative scenarios
- Test bulk operations
- Test security (CRUD/FLS)

```apex
@isTest
private class RecordLookupControllerTest {
    @testSetup
    static void setup() {
        // Create test data
        List<Account> accounts = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            accounts.add(new Account(Name = 'Test ' + i));
        }
        insert accounts;
    }
    
    @isTest
    static void testSearchRecords() {
        // Test implementation
    }
    
    @isTest
    static void testSearchRecords_NoResults() {
        // Test edge case
    }
    
    @isTest
    static void testSearchRecords_Error() {
        // Test error handling
    }
}
```

### LWC Testing

- Test in multiple Salesforce orgs
- Test with different objects
- Test on desktop and mobile
- Test with keyboard navigation
- Test with screen readers (accessibility)

### Manual Testing Checklist

- [ ] Component renders correctly
- [ ] Search returns relevant results
- [ ] Selection updates the record
- [ ] Clear button works
- [ ] Loading states display
- [ ] Error messages are clear
- [ ] Toast notifications appear
- [ ] Keyboard navigation works
- [ ] Works on mobile
- [ ] Accessible with screen reader

## Questions?

Feel free to:
- Open an issue for questions
- Start a discussion on GitHub Discussions
- Reach out on Salesforce Stack Exchange

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

Thank you for contributing! 🙌

---

**Happy Coding!** 💻✨

