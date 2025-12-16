import 'package:flutter/material.dart';

class BatchListPage extends StatelessWidget {
  const BatchListPage({Key? key}) : super(key: key);

  // Mock data for batches
  final List<Map<String, dynamic>> batches = [
    {
      'id': 1,
      'productSku': 'SKU001',
      'productName': 'Товар 1',
      'productionDate': '2023-06-15',
      'expiryDate': '2024-06-15',
      'quantity': 100,
      'isExpired': false,
    },
    {
      'id': 2,
      'productSku': 'SKU002',
      'productName': 'Товар 2',
      'productionDate': '2022-01-10',
      'expiryDate': '2023-01-10',
      'quantity': 50,
      'isExpired': true, // Expired
    },
    {
      'id': 3,
      'productSku': 'SKU003',
      'productName': 'Товар 3',
      'productionDate': '2023-12-01',
      'expiryDate': '2025-12-01',
      'quantity': 200,
      'isExpired': false,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Список партий'),
      ),
      body: ListView.builder(
        itemCount: batches.length,
        itemBuilder: (context, index) {
          final batch = batches[index];
          return Card(
            margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: ListTile(
              leading: batch['isExpired']
                  ? const Icon(
                      Icons.warning_rounded,
                      color: Colors.red,
                      size: 32,
                    )
                  : const Icon(
                      Icons.check_circle,
                      color: Colors.green,
                      size: 32,
                    ),
              title: Text(
                '${batch['productSku']} - ${batch['productName']}',
                style: batch['isExpired']
                    ? const TextStyle(
                        color: Colors.red,
                        fontWeight: FontWeight.bold,
                      )
                    : null,
              ),
              subtitle: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Производство: ${batch['productionDate']}'),
                  Text('Срок годности: До ${batch['expiryDate']}'),
                  Text('Остаток: ${batch['quantity']} шт.'),
                ],
              ),
              trailing: batch['isExpired']
                  ? const Text(
                      'Просрочено',
                      style: TextStyle(
                        color: Colors.red,
                        fontWeight: FontWeight.bold,
                      ),
                    )
                  : const Text(
                      'Годен',
                      style: TextStyle(
                        color: Colors.green,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
            ),
          );
        },
      ),
    );
  }
}