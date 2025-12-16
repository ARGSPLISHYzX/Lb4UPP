import 'dart:convert';
import 'package:http/http.dart' as http;
import '../services/api_service.dart';

class Location {
  final int id;
  final int zoneId;
  final String code;
  final String type;

  Location({
    required this.id,
    required this.zoneId,
    required this.code,
    required this.type,
  });

  factory Location.fromJson(Map<String, dynamic> json) {
    return Location(
      id: json['id'],
      zoneId: json['zoneId'],
      code: json['code'],
      type: json['type'],
    );
  }
}

class LocationService {
  final ApiService apiService = ApiService();

  Future<Location?> getLocationByCode(String code) async {
    try {
      final response = await apiService.get('/api/locations?code=$code');
      
      if (response.statusCode == 200) {
        final List<dynamic> locations = jsonDecode(response.body);
        if (locations.isNotEmpty) {
          return Location.fromJson(locations[0]);
        }
      }
      
      return null;
    } catch (e) {
      print('Error fetching location: $e');
      return null;
    }
  }
}