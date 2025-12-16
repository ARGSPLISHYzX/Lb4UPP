import 'package:flutter/material.dart';

class StockListPage extends StatelessWidget {
  const StockListPage({Key? key}) : super(key: key);

  // Mock data for stock items
  final List<Map<String, dynamic>> stockItems = [
    {
      'batchId': 1,
      'productSku': 'SKU001',
      'productName': 'Товар 1',
      'locationCode': 'A01',
      'productionDate': '2023-06-15',
      'expiryDate': '2024-06-15',
      'quantity': 100,
      'isExpired': false,
    },
    {
      'batchId': 2,
      'productSku': 'SKU002',
      'productName': 'Товар 2',
      'locationCode': 'B02',
      'productionDate': '2022-01-10',
      'expiryDate': '2023-01-10',
      'quantity': 50,
      'isExpired': true, // Expired
    },
    {
      'batchId': 3,
      'productSku': 'SKU003',
      'productName': 'Товар 3',
      'locationCode': 'C03',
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
        title: const Text('Складские остатки'),
      ),
      body: ListView.builder(
        itemCount: stockItems.length,
        itemBuilder: (context, index) {
          final item = stockItems[index];
          return Card(
            margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          '${item['productSku']} - ${item['productName']}',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: item['isExpired'] ? Colors.red : null,
                          ),
                        ),
                      ),
                      if (item['isExpired'])
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.red,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: const Text(
                            'ПРОСРОЧЕНО',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text('Ячейка: ${item['locationCode']}'),
                  const SizedBox(height: 4),
                  Text('Производство: ${item['productionDate']}'),
                  const SizedBox(height: 4),
                  Text(
                    'До: ${item['expiryDate']}',
                    style: TextStyle(
                      color: item['isExpired'] ? Colors.red : null,
                      fontWeight: item['isExpired'] ? FontWeight.bold : null,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          color: item['quantity'] < 10 ? Colors.orange : Colors.blue,
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          'Остаток: ${item['quantity']} шт.',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 14,
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}