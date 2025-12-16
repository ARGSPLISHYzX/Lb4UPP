import 'package:flutter/material.dart';

class IncomingDocumentItem {
  final int id;
  final int productId;
  final String productName;
  final int expectedQuantity;
  int actualQuantity; // This will be editable

  IncomingDocumentItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.expectedQuantity,
    required this.actualQuantity,
  });

  int get difference => actualQuantity - expectedQuantity;
  bool get hasDiscrepancy => difference != 0;
}

class DocumentItemsComparisonScreen extends StatefulWidget {
  final int documentId;
  final List<IncomingDocumentItem> items;

  const DocumentItemsComparisonScreen({
    Key? key,
    required this.documentId,
    required this.items,
  }) : super(key: key);

  @override
  State<DocumentItemsComparisonScreen> createState() => _DocumentItemsComparisonScreenState();
}

class _DocumentItemsComparisonScreenState extends State<DocumentItemsComparisonScreen> {
  late List<IncomingDocumentItem> _items;

  @override
  void initState() {
    super.initState();
    _items = List.from(widget.items); // Create a copy to allow modifications
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Сверка накладной'),
      ),
      body: ListView.builder(
        itemCount: _items.length,
        itemBuilder: (context, index) {
          final item = _items[index];
          return _buildItemCard(item, index);
        },
      ),
    );
  }

  Widget _buildItemCard(IncomingDocumentItem item, int index) {
    final hasDiscrepancy = item.hasDiscrepancy;
    
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      color: hasDiscrepancy ? Colors.red[50] : Colors.green[50], // Red for discrepancies, green for matches
      elevation: hasDiscrepancy ? 4 : 2,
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
                    item.productName,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: hasDiscrepancy ? Colors.red : Colors.green,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: hasDiscrepancy ? Colors.red : Colors.green,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    hasDiscrepancy ? 'РАСХОЖДЕНИЕ' : 'OK',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            _buildInfoRow('ID товара:', item.productId.toString()),
            _buildInfoRow('Ожидаемое кол-во:', item.expectedQuantity.toString()),
            Row(
              children: [
                const Text('Фактическое кол-во:'),
                const SizedBox(width: 8),
                SizedBox(
                  width: 100,
                  child: TextField(
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      border: OutlineInputBorder(),
                      hintText: '0',
                    ),
                    initialValue: item.actualQuantity.toString(),
                    onChanged: (value) {
                      setState(() {
                        item.actualQuantity = int.tryParse(value) ?? 0;
                      });
                    },
                  ),
                ),
                const Spacer(),
                Text(
                  'Разница: ${item.difference}',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: item.difference > 0 ? Colors.green : Colors.red,
                  ),
                ),
              ],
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
            width: 120,
            child: Text(
              label,
              style: const TextStyle(
                fontWeight: FontWeight.w500,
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