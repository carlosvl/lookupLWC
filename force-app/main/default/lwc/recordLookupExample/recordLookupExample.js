import { LightningElement, track } from 'lwc';

export default class RecordLookupExample extends LightningElement {
    @track selectedAccountId;
    @track selectedContactId;
    @track selectedOpportunityId;

    handleAccountChange(event) {
        this.selectedAccountId = event.detail.value;
        console.log('Account selected:', {
            recordId: event.detail.value,
            fieldApiName: event.detail.fieldApiName,
            objectApiName: event.detail.objectApiName
        });
    }

    handleContactChange(event) {
        this.selectedContactId = event.detail.value;
        console.log('Contact selected:', {
            recordId: event.detail.value,
            fieldApiName: event.detail.fieldApiName,
            objectApiName: event.detail.objectApiName
        });
    }

    handleOpportunityChange(event) {
        this.selectedOpportunityId = event.detail.value;
        console.log('Opportunity selected:', {
            recordId: event.detail.value,
            fieldApiName: event.detail.fieldApiName,
            objectApiName: event.detail.objectApiName
        });
    }
}

