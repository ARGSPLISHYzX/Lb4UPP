import 'dart:typed_data';
import 'package:http/http.dart' as http;
import '../services/api_service.dart';
import 'package:file_saver/file_saver.dart';

class ReportExportService {
  final ApiService apiService = ApiService();

  Future<void> exportStockReport({
    int? warehouseId,
    String? startDate,
    String? endDate,
    String? category,
  }) async {
    try {
      // Build query parameters
      final queryParams = <String, String>{};
      if (warehouseId != null) queryParams['warehouseId'] = warehouseId.toString();
      if (startDate != null) queryParams['startDate'] = startDate;
      if (endDate != null) queryParams['endDate'] = endDate;
      if (category != null) queryParams['category'] = category;

      // Convert map to query string
      final queryString = queryParams.entries
          .map((e) => '${Uri.encodeComponent(e.key)}=${Uri.encodeComponent(e.value)}')
          .join('&');

      // Make the request
      final response = await apiService.get('/api/reports/stock/export?$queryString');
      
      if (response.statusCode == 200) {
        // Save the file
        await FileSaver.instance.saveAs(
          name: 'stock_report_${DateTime.now().year}${DateTime.now().month}${DateTime.now().day}.xlsx',
          bytes: response.bodyBytes,
          ext: 'xlsx',
        );
      } else {
        throw Exception('Failed to export report: ${response.statusCode}');
      }
    } catch (e) {
      print('Error exporting report: $e');
      rethrow;
    }
  }
}