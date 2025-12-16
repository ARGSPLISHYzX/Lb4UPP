import 'dart:convert';
import 'package:http/http.dart' as http;
import '../services/api_service.dart';

class InventoryItem {
  final int id;
  final int productId;
  final String productName;
  final int locationId;
  final String locationCode;
  final int systemQuantity;
  int actualQuantity; // This will be editable

  InventoryItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.locationId,
    required this.locationCode,
    required this.systemQuantity,
    required this.actualQuantity,
  });

  factory InventoryItem.fromJson(Map<String, dynamic> json) {
    return InventoryItem(
      id: json['id'],
      productId: json['productId'],
      productName: json['productName'],
      locationId: json['locationId'],
      locationCode: json['locationCode'],
      systemQuantity: json['systemQuantity'],
      actualQuantity: json['systemQuantity'], // Start with system quantity
    );
  }

  double get discrepancyPercentage {
    if (systemQuantity == 0) {
      // If system is 0 but actual > 0, discrepancy is 100% (1.0)
      return actualQuantity > 0 ? 100.0 : 0.0;
    }
    return ((actualQuantity - systemQuantity).abs() / systemQuantity) * 100;
  }

  bool get hasSignificantDiscrepancy {
    // Using 5% threshold
    return discrepancyPercentage > 5.0;
  }
}

class InventoryCheckService {
  final ApiService apiService = ApiService();

  Future<List<InventoryItem>> getInventoryItems(int inventoryCheckId, String locationCode) async {
    try {
      final response = await apiService.get('/api/inventory-checks/$inventoryCheckId/items?locationCode=$locationCode');
      
      if (response.statusCode == 200) {
        final List<dynamic> items = jsonDecode(response.body);
        return items.map((item) => InventoryItem.fromJson(item)).toList();
      }
      
      throw Exception('Failed to load inventory items: ${response.statusCode}');
    } catch (e) {
      print('Error fetching inventory items: $e');
      throw e;
    }
  }

  Future<int> createInventoryCheck(int warehouseId) async {
    try {
      final response = await apiService.post(
        '/api/inventory-checks',
        jsonEncode({'warehouseId': warehouseId}),
      );
      
      if (response.statusCode == 201) {
        final result = jsonDecode(response.body);
        return result['id'];
      }
      
      throw Exception('Failed to create inventory check: ${response.statusCode}');
    } catch (e) {
      print('Error creating inventory check: $e');
      throw e;
    }
  }
}