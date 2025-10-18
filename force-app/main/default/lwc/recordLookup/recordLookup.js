import { LightningElement, api, wire, track } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import searchRecords from '@salesforce/apex/RecordLookupController.searchRecords';
import getRecordById from '@salesforce/apex/RecordLookupController.getRecordById';

const DELAY = 300; // Debounce delay in milliseconds
const MIN_SEARCH_LENGTH = 3; // Minimum characters before searching

export default class RecordLookup extends LightningElement {
    // Public properties for configuration
    @api objectApiName = 'Account'; // The object to search in (related object)
    @api parentObjectApiName = ''; // The object of the current record (e.g., 'Opportunity')
    @api fieldApiName = ''; // The field that stores the relationship
    @api label = 'Search'; // Label for the input
    @api placeholder = 'Search...'; // Placeholder text
    @api isRequired = false; // Whether the field is required
    @api disabled = false; // Whether the field is disabled
    @api maxResults = 10; // Maximum number of results to display
    @api minSearchLength = MIN_SEARCH_LENGTH; // Minimum search characters
    @api recordId; // Current record ID (for record pages)
    
    // Private properties
    @track searchInput = '';
    @track searchResults = [];
    @track selectedRecord = null;
    @track isLoading = false;
    @track isDropdownOpen = false;
    @track errorMessage = '';
    
    delayTimeout;
    blurTimeout;
    _recordId = null;
    _initialLoadComplete = false;
    
    /**
     * Wire adapter to load record data when on a record page
     */
    @wire(getRecord, { recordId: '$recordId', fields: '$fieldsToLoad' })
    wiredRecord({ error, data }) {
        if (data && this.fieldApiName && !this._initialLoadComplete) {
            try {
                // Build the field reference dynamically
                const fieldReference = this.parentObjectApiName 
                    ? `${this.parentObjectApiName}.${this.fieldApiName}`
                    : this.fieldApiName;
                
                const fieldValue = getFieldValue(data, fieldReference);
                
                if (fieldValue && fieldValue !== this._recordId) {
                    // Load the related record if there's a value
                    this._recordId = fieldValue;
                    this.loadRecordById(fieldValue);
                    this._initialLoadComplete = true;
                }
            } catch (e) {
                // Field might not exist or error in parsing - this is ok for new records
                console.debug('Field not loaded or empty:', e.message);
            }
        } else if (error) {
            console.error('Error loading record:', error);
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
        return `No ${this.objectApiName} records found`;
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
        return iconMap[this.objectApiName] || 'standard:record';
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
        if (!this.objectApiName) {
            this.errorMessage = 'Object API Name is required';
            return;
        }
        
        this.isLoading = true;
        this.isDropdownOpen = true;
        
        searchRecords({
            searchTerm: this.searchInput,
            objectApiName: this.objectApiName,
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
        
        // Dispatch change event with null value
        this.dispatchChangeEvent(null);
        
        // Focus back on input
        const input = this.template.querySelector('input');
        if (input) {
            input.focus();
        }
    }
    
    /**
     * Load a record by its ID (used when setting value programmatically)
     */
    loadRecordById(recordId) {
        getRecordById({
            recordId: recordId,
            objectApiName: this.objectApiName
        })
            .then(result => {
                if (result) {
                    this.selectedRecord = result;
                    this.searchInput = result.name;
                }
            })
            .catch(error => {
                console.error('Error loading record:', error);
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
                objectApiName: this.objectApiName
            }
        });
        this.dispatchEvent(changeEvent);
    }
    
    /**
     * Get error message from error object
     */
    getErrorMessage(error) {
        if (error.body && error.body.message) {
            return error.body.message;
        } else if (error.message) {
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

