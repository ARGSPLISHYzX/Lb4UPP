import 'package:flutter/material.dart';

class StockListPage extends StatefulWidget {
  const StockListPage({Key? key}) : super(key: key);

  @override
  State<StockListPage> createState() => _StockListPageState();
}

class _StockListPageState extends State<StockListPage> {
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
      'quantity': 5,
      'isExpired': false, // Low stock
    },
    {
      'batchId': 4,
      'productSku': 'SKU004',
      'productName': 'Товар 4',
      'locationCode': 'D04',
      'productionDate': '2023-11-20',
      'expiryDate': '2024-11-20',
      'quantity': 2,
      'isExpired': false, // Low stock
    },
  ];

  bool _showExpiredOnly = false;
  bool _showLowStockOnly = false;

  List<Map<String, dynamic>> get filteredStockItems {
    var items = stockItems;

    if (_showExpiredOnly) {
      items = items.where((item) => item['isExpired'] == true).toList();
    }

    if (_showLowStockOnly) {
      items = items.where((item) => item['quantity'] < 10).toList();
    }

    // If both filters are active, show items that match both conditions
    if (_showExpiredOnly && _showLowStockOnly) {
      items = stockItems
          .where((item) => item['isExpired'] == true && item['quantity'] < 10)
          .toList();
    }

    return items;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Складские остатки'),
      ),
      body: Column(
        children: [
          // Filter toggles
          Container(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                Expanded(
                  child: FilterToggle(
                    label: 'Только просроченные',
                    value: _showExpiredOnly,
                    onChanged: (value) {
                      setState(() {
                        _showExpiredOnly = value;
                        if (value && _showLowStockOnly) {
                          _showLowStockOnly = false; // Reset low stock filter when expired-only is selected
                        }
                      });
                    },
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: FilterToggle(
                    label: 'Низкий остаток (<10)',
                    value: _showLowStockOnly,
                    onChanged: (value) {
                      setState(() {
                        _showLowStockOnly = value;
                        if (value && _showExpiredOnly) {
                          _showExpiredOnly = false; // Reset expired filter when low stock-only is selected
                        }
                      });
                    },
                  ),
                ),
              ],
            ),
          ),
          
          // Results count
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: Row(
              children: [
                Text(
                  'Показано: ${filteredStockItems.length} из ${stockItems.length}',
                  style: const TextStyle(fontSize: 14),
                ),
              ],
            ),
          ),
          
          // Stock list
          Expanded(
            child: ListView.builder(
              itemCount: filteredStockItems.length,
              itemBuilder: (context, index) {
                final item = filteredStockItems[index];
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
          ),
        ],
      ),
    );
  }
}

class FilterToggle extends StatelessWidget {
  final String label;
  final bool value;
  final Function(bool) onChanged;

  const FilterToggle({
    Key? key,
    required this.label,
    required this.value,
    required this.onChanged,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        border: Border.all(
          color: value ? Colors.blue : Colors.grey,
          width: value ? 2.0 : 1.0,
        ),
        borderRadius: BorderRadius.circular(8.0),
      ),
      child: SwitchListTile(
        title: Text(
          label,
          style: TextStyle(
            color: value ? Colors.blue : null,
            fontWeight: value ? FontWeight.bold : null,
          ),
        ),
        value: value,
        onChanged: onChanged,
        contentPadding: const EdgeInsets.symmetric(horizontal: 12.0),
        activeColor: Colors.blue,
        tileColor: value ? Colors.blue.shade50 : null,
      ),
    );
  }
}