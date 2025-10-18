/**
 * @description Controller class for the recordLookup Lightning Web Component
 * Provides server-side search functionality for looking up records by name
 */
public with sharing class RecordLookupController {
    
    /**
     * @description Searches for records in the specified object that match the search term
     * @param searchTerm The text to search for in the Name field
     * @param objectApiName The API name of the object to search (e.g., 'Account', 'Contact')
     * @param limitResults Maximum number of results to return
     * @return List of matching records with Id and Name fields
     */
    @AuraEnabled(cacheable=true)
    public static List<LookupResult> searchRecords(String searchTerm, String objectApiName, Integer limitResults) {
        List<LookupResult> results = new List<LookupResult>();
        
        try {
            // Validate inputs
            if (String.isBlank(searchTerm) || String.isBlank(objectApiName)) {
                return results;
            }
            
            // Set default limit if not provided
            if (limitResults == null || limitResults <= 0) {
                limitResults = 10;
            }
            
            // Sanitize search term and prepare for SOQL
            String sanitizedSearchTerm = String.escapeSingleQuotes(searchTerm);
            String searchPattern = '%' + sanitizedSearchTerm + '%';
            
            // Build and execute dynamic SOQL query
            String query = 'SELECT Id, Name FROM ' + 
                          String.escapeSingleQuotes(objectApiName) + 
                          ' WHERE Name LIKE :searchPattern ' +
                          ' ORDER BY Name ASC ' +
                          ' LIMIT :limitResults';
            
            List<SObject> records = Database.query(query);
            
            // Convert SObjects to LookupResult wrapper
            for (SObject record : records) {
                results.add(new LookupResult(
                    (String) record.get('Id'),
                    (String) record.get('Name')
                ));
            }
            
        } catch (Exception e) {
            // Log error and throw AuraHandledException for proper client-side handling
            System.debug('Error in searchRecords: ' + e.getMessage());
            throw new AuraHandledException('Error searching records: ' + e.getMessage());
        }
        
        return results;
    }
    
    /**
     * @description Retrieves a single record by its Id
     * @param recordId The Id of the record to retrieve
     * @param objectApiName The API name of the object
     * @return The record with Id and Name fields
     */
    @AuraEnabled(cacheable=true)
    public static LookupResult getRecordById(String recordId, String objectApiName) {
        try {
            if (String.isBlank(recordId) || String.isBlank(objectApiName)) {
                return null;
            }
            
            String query = 'SELECT Id, Name FROM ' + 
                          String.escapeSingleQuotes(objectApiName) + 
                          ' WHERE Id = :recordId ' +
                          ' LIMIT 1';
            
            List<SObject> records = Database.query(query);
            
            if (!records.isEmpty()) {
                SObject record = records[0];
                return new LookupResult(
                    (String) record.get('Id'),
                    (String) record.get('Name')
                );
            }
            
        } catch (Exception e) {
            System.debug('Error in getRecordById: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving record: ' + e.getMessage());
        }
        
        return null;
    }
    
    /**
     * @description Wrapper class to return lookup results in a consistent format
     */
    public class LookupResult {
        @AuraEnabled public String id { get; set; }
        @AuraEnabled public String name { get; set; }
        
        public LookupResult(String id, String name) {
            this.id = id;
            this.name = name;
        }
    }
}

