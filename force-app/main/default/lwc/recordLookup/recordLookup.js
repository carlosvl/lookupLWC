import { LightningElement, api, wire, track } from 'lwc';
import { getRecord, getFieldValue, updateRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import searchRecords from '@salesforce/apex/RecordLookupController.searchRecords';
import getRecordById from '@salesforce/apex/RecordLookupController.getRecordById';

const DELAY = 300; // Debounce delay in milliseconds
const MIN_SEARCH_LENGTH = 3; // Minimum characters before searching

export default class RecordLookup extends LightningElement {
    // Public properties for configuration
    @api lookupObjectApiName; // The object to search in (e.g., 'Account', 'Contact')
    @api parentObjectApiName; // The object of the current record (e.g., 'Opportunity')
    @api fieldApiName; // The field that stores the relationship
    @api label = 'Search'; // Label for the input
    @api placeholder = 'Search...'; // Placeholder text
    @api isRequired = false; // Whether the field is required
    @api disabled = false; // Whether the field is disabled
    @api maxResults = 10; // Maximum number of results to display
    @api minSearchLength = MIN_SEARCH_LENGTH; // Minimum search characters
    @api recordId; // Current record ID (for record pages)
    @api allowCreate = false; // Whether to allow creating new records
    @api createFields = ''; // Comma-separated list of field API names for create form (e.g., 'Name,Phone,Industry')
    @api recordTypeId; // Record Type ID to use when creating new records
    
    // Private properties
    @track searchInput = '';
    @track searchResults = [];
    @track selectedRecord = null;
    @track isLoading = false;
    @track isDropdownOpen = false;
    @track errorMessage = '';
    @track isCreateModalOpen = false;
    @track isSavingNewRecord = false;
    
    delayTimeout;
    blurTimeout;
    _recordId = null;
    _initialLoadComplete = false;
    
    /**
     * Lifecycle hook - called when component is inserted into DOM
     */
    connectedCallback() {
        console.log('🔧 Component Connected - Property Values:', {
            lookupObjectApiName: this.lookupObjectApiName,
            parentObjectApiName: this.parentObjectApiName,
            fieldApiName: this.fieldApiName,
            recordId: this.recordId,
            label: this.label,
            placeholder: this.placeholder,
            isRequired: this.isRequired,
            disabled: this.disabled,
            maxResults: this.maxResults,
            minSearchLength: this.minSearchLength,
            allowCreate: this.allowCreate,
            createFields: this.createFields,
            recordTypeId: this.recordTypeId
        });
        
        // Log field update capability
        if (this.recordId && this.fieldApiName && this.parentObjectApiName) {
            console.log('✅ Field auto-update is ENABLED (all required properties configured)');
        } else {
            console.log('⚠️ Field auto-update is DISABLED - missing:', {
                recordId: this.recordId ? '✓' : '✗ MISSING',
                fieldApiName: this.fieldApiName ? '✓' : '✗ MISSING',
                parentObjectApiName: this.parentObjectApiName ? '✓' : '✗ MISSING'
            });
        }
    }
    
    /**
     * Wire adapter to load record data when on a record page
     */
    @wire(getRecord, { recordId: '$recordId', fields: '$fieldsToLoad' })
    wiredRecord({ error, data }) {
        console.log('🔍 Wire adapter fired:', {
            hasData: !!data,
            hasError: !!error,
            recordId: this.recordId,
            fieldApiName: this.fieldApiName,
            parentObjectApiName: this.parentObjectApiName,
            lookupObjectApiName: this.lookupObjectApiName,
            fieldsToLoad: this.fieldsToLoad,
            initialLoadComplete: this._initialLoadComplete
        });
        
        if (data && this.fieldApiName && !this._initialLoadComplete) {
            try {
                // Build the field reference dynamically
                const fieldReference = this.parentObjectApiName 
                    ? `${this.parentObjectApiName}.${this.fieldApiName}`
                    : this.fieldApiName;
                
                console.log('🔍 Attempting to get field value:', {
                    fieldReference,
                    dataFields: data.fields ? Object.keys(data.fields) : 'no fields'
                });
                
                const fieldValue = getFieldValue(data, fieldReference);
                
                console.log('🔍 Field value retrieved:', fieldValue);
                
                if (fieldValue && fieldValue !== this._recordId) {
                    // Load the related record if there's a value
                    console.log('✅ Loading related record:', fieldValue);
                    this._recordId = fieldValue;
                    this.loadRecordById(fieldValue);
                    this._initialLoadComplete = true;
                } else if (!fieldValue) {
                    console.log('ℹ️ No field value found (empty or null)');
                }
            } catch (e) {
                // Field might not exist or error in parsing - this is ok for new records
                console.warn('⚠️ Error loading field:', e.message, e);
            }
        } else if (error) {
            console.error('❌ Error loading record:', error);
        } else if (!data) {
            console.log('ℹ️ No data yet');
        } else if (!this.fieldApiName) {
            console.log('ℹ️ No fieldApiName configured');
        } else if (this._initialLoadComplete) {
            console.log('ℹ️ Initial load already complete');
        }
    }
    
    /**
     * Computed property to build the fields array for wire adapter
     */
    get fieldsToLoad() {
        if (this.recordId && this.fieldApiName && this.parentObjectApiName) {
            return [`${this.parentObjectApiName}.${this.fieldApiName}`];
        }
        return [];
    }
    
    /**
     * Public API to set the selected record by ID
     */
    @api
    set value(recordId) {
        if (recordId && recordId !== this._recordId) {
            this._recordId = recordId;
            this.loadRecordById(recordId);
        } else if (!recordId) {
            this._recordId = null;
            this.selectedRecord = null;
            this.searchInput = '';
        }
    }
    
    get value() {
        return this._recordId;
    }
    
    /**
     * Get the effective lookup object API name
     */
    get effectiveLookupObjectApiName() {
        return this.lookupObjectApiName || 'Account';
    }
    
    /**
     * Computed property for dropdown CSS classes
     */
    get dropdownClass() {
        let classes = 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click';
        if (this.isDropdownOpen) {
            classes += ' slds-is-open';
        }
        return classes;
    }
    
    /**
     * Computed property to check if there are results
     */
    get hasResults() {
        return this.searchResults && this.searchResults.length > 0;
    }
    
    /**
     * Computed property to show "no results" message
     */
    get showNoResults() {
        return !this.isLoading && 
               !this.hasResults && 
               this.searchInput.length >= this.minSearchLength &&
               !this.selectedRecord;
    }
    
    /**
     * Computed property to show minimum characters message
     */
    get showMinCharsMessage() {
        return !this.isLoading &&
               !this.hasResults &&
               this.searchInput.length > 0 &&
               this.searchInput.length < this.minSearchLength &&
               !this.selectedRecord;
    }
    
    /**
     * Message to display when no results found
     */
    get noResultsMessage() {
        return `No ${this.effectiveLookupObjectApiName} records found`;
    }
    
    /**
     * Get the icon for the object
     */
    get objectIcon() {
        // Map common objects to their icons
        const iconMap = {
            'Account': 'standard:account',
            'Contact': 'standard:contact',
            'Lead': 'standard:lead',
            'Opportunity': 'standard:opportunity',
            'Case': 'standard:case',
            'User': 'standard:user',
            'Campaign': 'standard:campaign'
        };
        return iconMap[this.effectiveLookupObjectApiName] || 'standard:record';
    }
    
    /**
     * Computed property to check if create new is enabled
     */
    get showCreateNew() {
        return this.allowCreate && this.createFieldsList.length > 0;
    }
    
    /**
     * Computed property to get the parsed create fields list
     */
    get createFieldsList() {
        if (!this.createFields || this.createFields.trim() === '') {
            return [];
        }
        return this.createFields.split(',').map(field => field.trim()).filter(field => field !== '');
    }
    
    /**
     * Computed property for the "New" button label
     */
    get newButtonLabel() {
        return `New ${this.effectiveLookupObjectApiName}`;
    }
    
    /**
     * Computed property for the create modal header
     */
    get createModalHeader() {
        return `Create New ${this.effectiveLookupObjectApiName}`;
    }
    
    /**
     * Handle input change with debouncing
     */
    handleInput(event) {
        this.searchInput = event.target.value;
        this.errorMessage = '';
        
        // Clear selected record when user starts typing
        if (this.selectedRecord) {
            this.selectedRecord = null;
            this._recordId = null;
            this.dispatchChangeEvent(null);
        }
        
        // Clear previous timeout
        if (this.delayTimeout) {
            clearTimeout(this.delayTimeout);
        }
        
        // If search input is less than minimum, show dropdown with message
        if (this.searchInput.length < this.minSearchLength) {
            this.searchResults = [];
            this.isDropdownOpen = true;
            return;
        }
        
        // Set new timeout for search
        this.delayTimeout = setTimeout(() => {
            this.performSearch();
        }, DELAY);
    }
    
    /**
     * Handle input focus
     */
    handleFocus() {
        if (this.searchInput.length > 0 || this.selectedRecord) {
            this.isDropdownOpen = true;
        }
    }
    
    /**
     * Handle input blur with delay to allow clicking on results
     */
    handleBlur() {
        // Delay closing dropdown to allow click events on results
        this.blurTimeout = setTimeout(() => {
            this.isDropdownOpen = false;
        }, 200);
    }
    
    /**
     * Perform the search
     */
    performSearch() {
        if (!this.effectiveLookupObjectApiName) {
            this.errorMessage = 'Lookup Object API Name is required';
            return;
        }
        
        this.isLoading = true;
        this.isDropdownOpen = true;
        
        searchRecords({
            searchTerm: this.searchInput,
            objectApiName: this.effectiveLookupObjectApiName,
            limitResults: this.maxResults
        })
            .then(result => {
                this.searchResults = result;
                this.errorMessage = '';
            })
            .catch(error => {
                this.searchResults = [];
                this.errorMessage = this.getErrorMessage(error);
                console.error('Error searching records:', error);
            })
            .finally(() => {
                this.isLoading = false;
            });
    }
    
    /**
     * Handle record selection
     */
    handleSelect(event) {
        const recordId = event.currentTarget.dataset.recordid;
        const selected = this.searchResults.find(result => result.id === recordId);
        
        if (selected) {
            this.selectedRecord = selected;
            this._recordId = selected.id;
            this.searchInput = selected.name;
            this.searchResults = [];
            this.isDropdownOpen = false;
            
            // Clear blur timeout
            if (this.blurTimeout) {
                clearTimeout(this.blurTimeout);
            }
            
            // If we're on a record page with a field configured, update the record
            if (this.recordId && this.fieldApiName) {
                this.updateRecordField(selected.id);
            }
            
            // Dispatch change event
            this.dispatchChangeEvent(selected.id);
        }
    }
    
    /**
     * Handle clear selection
     */
    handleClear() {
        this.selectedRecord = null;
        this._recordId = null;
        this.searchInput = '';
        this.searchResults = [];
        this.isDropdownOpen = false;
        this.errorMessage = '';
        
        // If we're on a record page with a field configured, update the record
        if (this.recordId && this.fieldApiName) {
            this.updateRecordField(null);
        }
        
        // Dispatch change event with null value
        this.dispatchChangeEvent(null);
        
        // Focus back on input
        const input = this.template.querySelector('input');
        if (input) {
            input.focus();
        }
    }
    
    /**
     * Handle creating a new record
     */
    handleCreateNew() {
        this.isCreateModalOpen = true;
        this.isDropdownOpen = false;
        this.isSavingNewRecord = false;
        
        // Clear blur timeout to prevent dropdown from closing
        if (this.blurTimeout) {
            clearTimeout(this.blurTimeout);
        }
    }
    
    /**
     * Handle closing the create modal
     */
    handleCloseModal() {
        this.isCreateModalOpen = false;
        this.isSavingNewRecord = false;
    }
    
    /**
     * Handle form submit (show spinner)
     */
    handleFormSubmit() {
        console.log('📝 Form submitted, starting save...');
        this.isSavingNewRecord = true;
    }
    
    /**
     * Handle successful record creation
     */
    handleRecordCreated(event) {
        try {
            const recordId = event.detail.id;
            
            console.log('✅ Record created successfully:', {
                recordId: recordId,
                parentRecordId: this.recordId,
                fieldApiName: this.fieldApiName,
                event: event,
                eventDetail: event.detail
            });
            
            // Reset loading state and close modal
            this.isSavingNewRecord = false;
            this.isCreateModalOpen = false;
            
            // Load and select the newly created record
            this._recordId = recordId;
            this.loadRecordById(recordId);
            
            // Dispatch change event immediately (for standalone usage)
            this.dispatchChangeEvent(recordId);
            
            // Show success toast
            this.showToast('Success', `${this.effectiveLookupObjectApiName} created successfully`, 'success');
            
            // If we're on a record page with a field configured, update the record
            // Do this AFTER showing success to avoid blocking the UI
            if (this.recordId && this.fieldApiName && this.parentObjectApiName) {
                console.log('🔄 Attempting to update parent record field...');
                this.updateRecordField(recordId);
            } else {
                console.log('ℹ️ Not on a record page or no field configured, skipping field update', {
                    hasRecordId: !!this.recordId,
                    hasFieldApiName: !!this.fieldApiName,
                    hasParentObjectApiName: !!this.parentObjectApiName
                });
            }
        } catch (error) {
            console.error('❌ Error in handleRecordCreated:', error);
            this.isSavingNewRecord = false;
            this.showToast('Error', 'Error processing created record: ' + error.message, 'error');
        }
    }
    
    /**
     * Handle error during record creation
     */
    handleRecordError(event) {
        console.error('❌ Error creating record:', {
            event: event,
            eventDetail: event.detail,
            message: event.detail?.message,
            output: event.detail?.output,
            fieldErrors: event.detail?.output?.fieldErrors,
            pageErrors: event.detail?.output?.errors
        });
        
        // Reset loading state
        this.isSavingNewRecord = false;
        
        let errorMessage = 'Error creating record';
        
        // Try to extract a meaningful error message
        if (event.detail?.output?.errors && event.detail.output.errors.length > 0) {
            errorMessage = event.detail.output.errors[0].message;
        } else if (event.detail?.output?.fieldErrors) {
            const fieldNames = Object.keys(event.detail.output.fieldErrors);
            if (fieldNames.length > 0) {
                const firstFieldError = event.detail.output.fieldErrors[fieldNames[0]];
                errorMessage = firstFieldError[0]?.message || errorMessage;
            }
        } else if (event.detail?.message) {
            errorMessage = event.detail.message;
        }
        
        this.showToast('Error', errorMessage, 'error');
    }
    
    /**
     * Load a record by its ID (used when setting value programmatically)
     */
    loadRecordById(recordId) {
        console.log('📞 loadRecordById called:', {
            recordId,
            effectiveLookupObjectApiName: this.effectiveLookupObjectApiName
        });
        
        getRecordById({
            recordId: recordId,
            objectApiName: this.effectiveLookupObjectApiName
        })
            .then(result => {
                console.log('📦 getRecordById result:', result);
                if (result) {
                    console.log('✅ Setting selected record:', result);
                    this.selectedRecord = result;
                    this.searchInput = result.name;
                } else {
                    console.warn('⚠️ No result returned from getRecordById');
                }
            })
            .catch(error => {
                console.error('❌ Error loading record:', error);
                console.error('❌ Error details:', {
                    message: error.message,
                    body: error.body,
                    statusCode: error.statusCode,
                    stack: error.stack
                });
                this.errorMessage = this.getErrorMessage(error);
            });
    }
    
    /**
     * Dispatch change event to parent component
     */
    dispatchChangeEvent(recordId) {
        const changeEvent = new CustomEvent('change', {
            detail: {
                value: recordId,
                fieldApiName: this.fieldApiName,
                lookupObjectApiName: this.effectiveLookupObjectApiName
            }
        });
        this.dispatchEvent(changeEvent);
    }
    
    /**
     * Update the record field in Salesforce
     */
    updateRecordField(value) {
        // Validate inputs
        if (!this.recordId) {
            console.warn('⚠️ Cannot update record: recordId is missing');
            return;
        }
        
        if (!this.fieldApiName) {
            console.warn('⚠️ Cannot update record: fieldApiName is missing');
            return;
        }
        
        const fields = {};
        fields['Id'] = this.recordId;
        fields[this.fieldApiName] = value;
        
        const recordInput = { fields };
        
        console.log('💾 Updating parent record:', {
            recordInput: recordInput,
            parentRecordId: this.recordId,
            fieldApiName: this.fieldApiName,
            newValue: value
        });
        
        updateRecord(recordInput)
            .then(() => {
                console.log('✅ Parent record field updated successfully');
                // Don't show another success toast - we already showed one for creation
                // this.showToast('Success', 'Record updated successfully', 'success');
            })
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
                
                const errorMessage = this.getErrorMessage(error);
                this.errorMessage = errorMessage;
                
                // Show a warning toast instead of error since the record was created successfully
                this.showToast('Warning', 
                    `Record created but could not update field: ${errorMessage}`, 
                    'warning');
            });
    }
    
    /**
     * Show toast notification
     */
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(event);
    }
    
    /**
     * Get error message from error object
     */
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
        
        if (error.message) {
            return error.message;
        }
        
        return 'An unknown error occurred';
    }
    
    /**
     * Public API to validate the component
     */
    @api
    validate() {
        if (this.isRequired && !this._recordId) {
            this.errorMessage = 'Please select a record';
            return false;
        }
        this.errorMessage = '';
        return true;
    }
    
    /**
     * Public API to get the selected record
     */
    @api
    getSelectedRecord() {
        return this.selectedRecord;
    }
}

