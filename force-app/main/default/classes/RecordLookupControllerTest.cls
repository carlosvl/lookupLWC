/**
 * @description Test class for RecordLookupController
 */
@isTest
private class RecordLookupControllerTest {
    
    @TestSetup
    static void setupTestData() {
        // Create test accounts
        List<Account> testAccounts = new List<Account>();
        testAccounts.add(new Account(Name = 'Test Account Alpha'));
        testAccounts.add(new Account(Name = 'Test Account Beta'));
        testAccounts.add(new Account(Name = 'Another Company'));
        testAccounts.add(new Account(Name = 'Alpha Industries'));
        insert testAccounts;
    }
    
    @isTest
    static void testSearchRecords_Success() {
        // Test successful search
        Test.startTest();
        List<RecordLookupController.LookupResult> results = 
            RecordLookupController.searchRecords('Test', 'Account', 10);
        Test.stopTest();
        
        // Verify results
        System.assertEquals(2, results.size(), 'Should find 2 accounts with "Test" in name');
        System.assert(results[0].name.contains('Test'), 'Result should contain search term');
    }
    
    @isTest
    static void testSearchRecords_CaseInsensitive() {
        // Test case-insensitive search
        Test.startTest();
        List<RecordLookupController.LookupResult> results = 
            RecordLookupController.searchRecords('alpha', 'Account', 10);
        Test.stopTest();
        
        // Verify results
        System.assertEquals(2, results.size(), 'Should find 2 accounts with "alpha" (case-insensitive)');
    }
    
    @isTest
    static void testSearchRecords_LimitResults() {
        // Test limit functionality
        Test.startTest();
        List<RecordLookupController.LookupResult> results = 
            RecordLookupController.searchRecords('Account', 'Account', 1);
        Test.stopTest();
        
        // Verify results
        System.assertEquals(1, results.size(), 'Should return only 1 result due to limit');
    }
    
    @isTest
    static void testSearchRecords_NoResults() {
        // Test search with no matches
        Test.startTest();
        List<RecordLookupController.LookupResult> results = 
            RecordLookupController.searchRecords('NonExistentName', 'Account', 10);
        Test.stopTest();
        
        // Verify results
        System.assertEquals(0, results.size(), 'Should return no results for non-existent name');
    }
    
    @isTest
    static void testSearchRecords_BlankSearchTerm() {
        // Test with blank search term
        Test.startTest();
        List<RecordLookupController.LookupResult> results = 
            RecordLookupController.searchRecords('', 'Account', 10);
        Test.stopTest();
        
        // Verify results
        System.assertEquals(0, results.size(), 'Should return no results for blank search term');
    }
    
    @isTest
    static void testSearchRecords_BlankObjectName() {
        // Test with blank object name
        Test.startTest();
        List<RecordLookupController.LookupResult> results = 
            RecordLookupController.searchRecords('Test', '', 10);
        Test.stopTest();
        
        // Verify results
        System.assertEquals(0, results.size(), 'Should return no results for blank object name');
    }
    
    @isTest
    static void testGetRecordById_Success() {
        // Get a test account
        Account testAccount = [SELECT Id, Name FROM Account WHERE Name = 'Test Account Alpha' LIMIT 1];
        
        // Test successful retrieval
        Test.startTest();
        RecordLookupController.LookupResult result = 
            RecordLookupController.getRecordById(testAccount.Id, 'Account');
        Test.stopTest();
        
        // Verify results
        System.assertNotEquals(null, result, 'Should return a result');
        System.assertEquals(testAccount.Id, result.id, 'Should return correct Id');
        System.assertEquals(testAccount.Name, result.name, 'Should return correct Name');
    }
    
    @isTest
    static void testGetRecordById_InvalidId() {
        // Test with invalid ID
        Test.startTest();
        RecordLookupController.LookupResult result = 
            RecordLookupController.getRecordById('001000000000000', 'Account');
        Test.stopTest();
        
        // Verify results
        System.assertEquals(null, result, 'Should return null for invalid Id');
    }
    
    @isTest
    static void testGetRecordById_BlankId() {
        // Test with blank ID
        Test.startTest();
        RecordLookupController.LookupResult result = 
            RecordLookupController.getRecordById('', 'Account');
        Test.stopTest();
        
        // Verify results
        System.assertEquals(null, result, 'Should return null for blank Id');
    }
}

