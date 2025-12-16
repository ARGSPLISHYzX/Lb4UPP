import 'package:connectivity_plus/connectivity_plus.dart';
import '../services/api_service.dart';
import '../models/offline_operation.dart';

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
    // Try to sync all offline operations
    print('Attempting to sync offline operations...');
    
    // This would typically pull from the offline operation service
    // For this example, we'll just return a successful sync
    bool syncSuccessful = await performSync();
    
    if (syncSuccessful) {
      print('Sync completed successfully');
      // In a real implementation, you would clear the offline operations
      // after successful sync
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
        return SyncResponse(success: true, message: 'Sync completed successfully');
      } else {
        return SyncResponse(success: false, message: 'Server error during sync');
      }
    } catch (e) {
      return SyncResponse(success: false, message: 'Network error: $e');
    }
  }
}

class SyncResponse {
  final bool success;
  final String message;

  SyncResponse({required this.success, required this.message});
}