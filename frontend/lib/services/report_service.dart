import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';
import 'package:open_file/open_file.dart';
import 'dart:convert';

class ReportService {
  static const String baseUrl = 'http://localhost:3000/api'; // Replace with your backend URL

  Future<void> downloadInventoryCountReport({
    int? warehouseId,
    String? dateFrom,
    String? dateTo,
    String format = 'xlsx', // Default to xlsx
  }) async {
    try {
      // Build query parameters
      final queryParameters = <String, String>{};
      if (warehouseId != null) queryParameters['warehouseId'] = warehouseId.toString();
      if (dateFrom != null) queryParameters['dateFrom'] = dateFrom;
      if (dateTo != null) queryParameters['dateTo'] = dateTo;
      queryParameters['format'] = format;

      // Construct the URL with query parameters
      final uri = Uri.parse('$baseUrl/reports/inventory-count').replace(queryParameters: queryParameters);

      // Make the request
      final response = await http.get(uri);

      if (response.statusCode == 200) {
        // Determine file extension based on format
        String fileExtension = '.xlsx';
        switch (format) {
          case 'csv':
            fileExtension = '.csv';
            break;
          case 'pdf':
            fileExtension = '.pdf';
            break;
        }

        // Get application documents directory
        final directory = await getApplicationDocumentsDirectory();
        final fileName = 'inventory_count_${DateTime.now().millisecondsSinceEpoch}$fileExtension';
        final filePath = '${directory.path}/$fileName';

        // Write the response body to a file
        final file = File(filePath);
        await file.writeAsBytes(response.bodyBytes);

        // Open the file
        final result = await OpenFile.open(filePath);
        if (result.type != ResultType.done) {
          throw Exception('Could not open file: ${result.message}');
        }
      } else {
        throw Exception('Failed to download report: ${response.statusCode}');
      }
    } catch (e) {
      print('Error downloading report: $e');
      rethrow;
    }
  }
}