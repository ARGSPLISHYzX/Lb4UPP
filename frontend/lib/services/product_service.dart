import 'dart:convert';
import 'package:http/http.dart' as http;
import '../services/api_service.dart';

class Product {
  final int id;
  final String sku;
  final String name;
  final String category;

  Product({
    required this.id,
    required this.sku,
    required this.name,
    required this.category,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'],
      sku: json['sku'],
      name: json['name'],
      category: json['category'],
    );
  }
}

class ProductService {
  final ApiService apiService = ApiService();

  Future<Product?> getProductBySku(String sku) async {
    try {
      final response = await apiService.get('/api/products?sku=$sku');
      
      if (response.statusCode == 200) {
        final List<dynamic> products = jsonDecode(response.body);
        if (products.isNotEmpty) {
          return Product.fromJson(products[0]);
        }
      }
      
      return null;
    } catch (e) {
      print('Error fetching product: $e');
      return null;
    }
  }
}