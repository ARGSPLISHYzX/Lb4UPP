import 'package:flutter/material.dart';

class BatchSelectorPage extends StatefulWidget {
  const BatchSelectorPage({Key? key}) : super(key: key);

  @override
  State<BatchSelectorPage> createState() => _BatchSelectorPageState();
}

class _BatchSelectorPageState extends State<BatchSelectorPage> {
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
      'productionDate': '2023-01-10',
      'expiryDate': '2024-01-10',
      'quantity': 50,
      'isExpired': false,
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

  Map<String, dynamic>? _selectedBatch;
  
  @override
  void initState() {
    super.initState();
    // Select the FIFO batch by default (oldest production date)
    _selectedBatch = _getFifoBatch();
  }

  Map<String, dynamic>? _getFifoBatch() {
    if (batches.isEmpty) return null;
    
    // Find the batch with the earliest production date (FIFO)
    var fifoBatch = batches[0];
    for (var batch in batches) {
      if (!batch['isExpired']) {
        DateTime batchDate = DateTime.parse(batch['productionDate']);
        DateTime fifoDate = DateTime.parse(fifoBatch['productionDate']);
        
        if (batchDate.isBefore(fifoDate)) {
          fifoBatch = batch;
        }
      }
    }
    
    return fifoBatch;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Выбор партии'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const Text(
              'Выберите партию для операции:',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<Map<String, dynamic>>(
              value: _selectedBatch,
              decoration: const InputDecoration(
                labelText: 'Доступные партии',
                border: OutlineInputBorder(),
              ),
              items: batches
                  .where((batch) => !batch['isExpired']) // Only show non-expired batches
                  .map((batch) {
                return DropdownMenuItem(
                  value: batch,
                  child: Text(
                    '${batch['productSku']} - Производство: ${batch['productionDate']} (Остаток: ${batch['quantity']} шт.)',
                    style: TextStyle(
                      color: batch['isExpired'] ? Colors.red : null,
                    ),
                  ),
                );
              }).toList(),
              onChanged: (Map<String, dynamic>? newValue) {
                setState(() {
                  _selectedBatch = newValue;
                });
              },
              isExpanded: true,
              selectedItemBuilder: (context) {
                return batches
                    .where((batch) => !batch['isExpired'])
                    .map((batch) {
                  return Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      '${batch['productSku']} - Производство: ${batch['productionDate']}',
                      overflow: TextOverflow.ellipsis,
                    ),
                  );
                }).toList();
              },
            ),
            const SizedBox(height: 24),
            if (_selectedBatch != null)
              Card(
                color: _selectedBatch!['isExpired'] ? Colors.red[50] : Colors.green[50],
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Выбранная партия:',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: _selectedBatch!['isExpired'] ? Colors.red : Colors.green,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text('Артикул: ${_selectedBatch!['productSku']}'),
                      Text('Наименование: ${_selectedBatch!['productName']}'),
                      Text('Производство: ${_selectedBatch!['productionDate']}'),
                      Text(
                        'Годен до: ${_selectedBatch!['expiryDate']}',
                        style: TextStyle(
                          color: _selectedBatch!['isExpired'] ? Colors.red : null,
                        ),
                      ),
                      Text('Остаток: ${_selectedBatch!['quantity']} шт.'),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}