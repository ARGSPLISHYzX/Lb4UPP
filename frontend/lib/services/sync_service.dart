import 'package:connectivity_plus/connectivity_plus.dart';
import '../services/api_service.dart';
import '../models/offline_operation.dart';

class ConflictQueue {
  static final List<OfflineOperation> _conflictQueue = [];
  
  static List<OfflineOperation> get conflicts => List.unmodifiable(_conflictQueue);
  
  static void add(OfflineOperation operation) {
    _conflictQueue.add(operation);
  }
  
  static void remove(OfflineOperation operation) {
    _conflictQueue.remove(operation);
  }
  
  static void clear() {
    _conflictQueue.clear();
  }
}

class SyncService {
  final ApiService apiService = ApiService();
  final Connectivity _connectivity = Connectivity();

  Future<bool> checkConnectivity() async {
    var result = await _connectivity.checkConnectivity();
    return result != ConnectivityResult.none;
  }

  Future<void> startSyncListener() async {
    // Listen for connectivity changes
    _connectivity.onConnectivityChanged.listen((ConnectivityResult result) async {
      if (result != ConnectivityResult.none) {
        // Internet is available, attempt to sync
        await attemptSync();
      }
    });
  }

  Future<void> attemptSync() async {
    print('Attempting to sync offline operations...');
    
    // This would typically pull from the offline operation service
    // For this example, we'll just return a successful sync
    bool syncSuccessful = await performSync();
    
    if (syncSuccessful) {
      print('Sync completed successfully');
    } else {
      print('Sync failed, will retry later');
    }
  }

  Future<bool> performSync() async {
    try {
      // This would normally get offline operations from the service
      // and send them to the backend
      
      // For demo purposes, return true
      return true;
    } catch (e) {
      print('Sync error: $e');
      return false;
    }
  }

  // Endpoint to sync operations
  Future<SyncResponse> syncOperations(List<OfflineOperation> operations) async {
    try {
      // Prepare data for sync
      final syncData = {
        'operations': operations.map((op) => {
          'type': op.type.toString().split('.').last, // incoming or outgoing
          'productId': op.productId,
          'batchId': op.batchId,
          'locationId': op.locationId,
          'quantity': op.quantity,
          'timestamp': op.timestamp.toIso8601String(),
          'documentId': op.documentId,
        }).toList(),
      };

      final response = await apiService.post('/api/sync/operations', syncData);
      
      if (response.statusCode == 200) {
        final responseBody = response.body;
        final syncResult = SyncResponse.fromJson(responseBody);
        
        // Check for conflicts in the response
        if (syncResult.hasConflicts) {
          _handleConflicts(syncResult);
        }
        
        return syncResult;
      } else {
        return SyncResponse(success: false, message: 'Server error during sync');
      }
    } catch (e) {
      return SyncResponse(success: false, message: 'Network error: $e');
    }
  }

  void _handleConflicts(SyncResponse response) {
    // Add operations that had conflicts to the conflict queue
    for (var conflict in response.conflictResults) {
      // In a real implementation, you would have the original OfflineOperation object
      // For now, we'll just log the conflict
      print('Conflict detected for operation: ${conflict.operationId}');
      
      // Show notification to user about conflicts
      // In a real app, you would show a more sophisticated UI
      _showConflictNotification(conflict);
    }
  }

  void _showConflictNotification(ConflictResult conflict) {
    print('CONFLICT ALERT: Operation ${conflict.operationId} has a conflict - ${conflict.error}');
    // In a real Flutter app, you would show a snackbar, dialog, or notification
  }
}

class SyncResponse {
  final bool success;
  final String message;
  final List<SyncOperationResult> results;
  final List<ConflictResult> conflictResults;

  SyncResponse({
    required this.success, 
    required this.message,
    this.results = const [],
    this.conflictResults = const [],
  });

  bool get hasConflicts => conflictResults.isNotEmpty;

  factory SyncResponse.fromJson(String jsonString) {
    // A real implementation would parse the JSON response from the server
    // For this demo, we'll return a default successful response
    return SyncResponse(success: true, message: 'Sync completed');
  }
}

class SyncOperationResult {
  final bool success;
  final dynamic operationId;
  final dynamic result;
  final String? error;

  SyncOperationResult({
    required this.success,
    this.operationId,
    this.result,
    this.error,
  });
}

class ConflictResult {
  final dynamic operationId;
  final String error;
  final String status; // 'conflict', 'missing', etc.

  ConflictResult({
    required this.operationId,
    required this.error,
    required this.status,
  });
}