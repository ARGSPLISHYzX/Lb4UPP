import 'package:flutter/material.dart';
import '../services/location_service.dart';

class LocationDetailsScreen extends StatelessWidget {
  final String scannedCode;
  final Location? location;

  const LocationDetailsScreen({
    Key? key,
    required this.scannedCode,
    this.location,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    if (location == null) {
      // Location not found
      return Scaffold(
        appBar: AppBar(
          title: const Text('Ячейка не найдена'),
        ),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.error_outline,
                color: Colors.red,
                size: 64,
              ),
              const SizedBox(height: 16),
              Text(
                'Ячейка с кодом "$scannedCode" не найдена',
                style: const TextStyle(fontSize: 18),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () {
                  Navigator.of(context).pop();
                },
                child: const Text('Повторить сканирование'),
              ),
            ],
          ),
        ),
      );
    }

    // Location found
    return Scaffold(
      appBar: AppBar(
        title: const Text('Информация о ячейке'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Найдена ячейка:',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    _buildInfoRow('Код ячейки:', location!.code),
                    _buildInfoRow('Тип:', location!.type),
                    _buildInfoRow('ID зоны:', location!.zoneId.toString()),
                    _buildInfoRow('ID ячейки:', location!.id.toString()),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            Center(
              child: ElevatedButton(
                onPressed: () {
                  // Return the location to the previous screen
                  Navigator.of(context).pop({'location': location, 'scannedCode': scannedCode});
                },
                child: const Text('Выбрать ячейку'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(
              label,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 16,
              ),
            ),
          ),
        ],
      ),
    );
  }
}