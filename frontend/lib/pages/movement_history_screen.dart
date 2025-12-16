import 'package:flutter/material.dart';

class MovementHistoryItem {
  final DateTime movedAt;
  final String sku;
  final String productName;
  final String fromLocationCode;
  final String toLocationCode;

  MovementHistoryItem({
    required this.movedAt,
    required this.sku,
    required this.productName,
    required this.fromLocationCode,
    required this.toLocationCode,
  });

  factory MovementHistoryItem.fromJson(Map<String, dynamic> json) {
    return MovementHistoryItem(
      movedAt: DateTime.parse(json['movedAt']),
      sku: json['sku'],
      productName: json['productName'],
      fromLocationCode: json['fromLocationCode'],
      toLocationCode: json['toLocationCode'],
    );
  }
}

class MovementHistoryScreen extends StatefulWidget {
  const MovementHistoryScreen({Key? key}) : super(key: key);

  @override
  State<MovementHistoryScreen> createState() => _MovementHistoryScreenState();
}

class _MovementHistoryScreenState extends State<MovementHistoryScreen> {
  List<MovementHistoryItem> _history = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadMovementHistory();
  }

  Future<void> _loadMovementHistory() async {
    setState(() {
      _isLoading = true;
    });

    try {
      // In a real implementation, this would fetch from the API
      // For now, using mock data
      await Future.delayed(const Duration(seconds: 1)); // Simulate API call
      
      setState(() {
        _history = [
          MovementHistoryItem(
            movedAt: DateTime(2023, 10, 15, 9, 30),
            sku: 'SKU001',
            productName: 'Товар 1',
            fromLocationCode: 'A01',
            toLocationCode: 'B02',
          ),
          MovementHistoryItem(
            movedAt: DateTime(2023, 10, 16, 14, 15),
            sku: 'SKU002',
            productName: 'Товар 2',
            fromLocationCode: 'B02',
            toLocationCode: 'C03',
          ),
          MovementHistoryItem(
            movedAt: DateTime(2023, 10, 17, 11, 45),
            sku: 'SKU003',
            productName: 'Товар 3',
            fromLocationCode: 'A05',
            toLocationCode: 'D04',
          ),
          MovementHistoryItem(
            movedAt: DateTime(2023, 10, 18, 16, 20),
            sku: 'SKU001',
            productName: 'Товар 1',
            fromLocationCode: 'B02',
            toLocationCode: 'A01',
          ),
        ];
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка загрузки истории: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('История перемещений'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _history.isEmpty
              ? const Center(child: Text('История перемещений пуста'))
              : RefreshIndicator(
                  onRefresh: _loadMovementHistory,
                  child: DataTable(
                    headingRowHeight: 50,
                    dataRowHeight: 40,
                    headingTextStyle: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 14,
                    ),
                    columns: const [
                      DataColumn(
                        label: Text('Дата'),
                      ),
                      DataColumn(
                        label: Text('Партия (артикул)'),
                      ),
                      DataColumn(
                        label: Text('Откуда'),
                      ),
                      DataColumn(
                        label: Text('Куда'),
                      ),
                    ],
                    rows: _history
                        .map(
                          (item) => DataRow(
                            cells: [
                              DataCell(
                                Text(
                                  '${item.movedAt.day}.${item.movedAt.month}.${item.movedAt.year} ${item.movedAt.hour}:${item.movedAt.minute.toString().padLeft(2, '0')}',
                                ),
                              ),
                              DataCell(
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      item.sku,
                                      style: const TextStyle(fontWeight: FontWeight.w500),
                                    ),
                                    Text(
                                      item.productName,
                                      style: const TextStyle(fontSize: 12, color: Colors.grey),
                                    ),
                                  ],
                                ),
                              ),
                              DataCell(
                                Text(
                                  item.fromLocationCode,
                                  style: const TextStyle(color: Colors.red),
                                ),
                              ),
                              DataCell(
                                Text(
                                  item.toLocationCode,
                                  style: const TextStyle(color: Colors.green),
                                ),
                              ),
                            ],
                          ),
                        )
                        .toList(),
                  ),
                ),
    );
  }
}