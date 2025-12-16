import 'package:flutter/material.dart';
import '../services/inventory_check_service.dart';

class InventoryItemsScreen extends StatefulWidget {
  final int inventoryCheckId;
  final String locationCode;

  const InventoryItemsScreen({
    Key? key,
    required this.inventoryCheckId,
    required this.locationCode,
  }) : super(key: key);

  @override
  State<InventoryItemsScreen> createState() => _InventoryItemsScreenState();
}

class _InventoryItemsScreenState extends State<InventoryItemsScreen> {
  List<InventoryItem> _items = [];
  bool _isLoading = true;
  final InventoryCheckService _inventoryService = InventoryCheckService();

  @override
  void initState() {
    super.initState();
    _loadItems();
  }

  Future<void> _loadItems() async {
    try {
      final items = await _inventoryService.getInventoryItems(
        widget.inventoryCheckId,
        widget.locationCode,
      );
      setState(() {
        _items = items;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка загрузки остатков: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Ячейка: ${widget.locationCode}'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _items.isEmpty
              ? const Center(
                  child: Text('В ячейке нет остатков для инвентаризации'),
                )
              : RefreshIndicator(
                  onRefresh: _loadItems,
                  child: ListView.builder(
                    itemCount: _items.length,
                    itemBuilder: (context, index) {
                      final item = _items[index];
                      return _buildItemCard(item);
                    },
                  ),
                ),
    );
  }

  Widget _buildItemCard(InventoryItem item) {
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
                    item.productName,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                if (item.hasSignificantDiscrepancy)
                  Container(
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: Colors.red,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: const Text(
                      'ВНИМАНИЕ!',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            _buildInfoRow('ID товара:', item.productId.toString()),
            _buildInfoRow('Ячейка:', item.locationCode),
            _buildInfoRow('Учётное кол-во:', item.systemQuantity.toString()),
            
            const SizedBox(height: 12),
            const Text(
              'Фактическое количество:',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
            TextField(
              keyboardType: TextInputType.number,
              decoration: InputDecoration(
                hintText: 'Введите количество',
                border: const OutlineInputBorder(),
                errorText: item.hasSignificantDiscrepancy ? 'Большое расхождение!' : null,
              ),
              initialValue: item.actualQuantity.toString(),
              onChanged: (value) {
                setState(() {
                  item.actualQuantity = int.tryParse(value) ?? 0;
                });
              },
            ),
            
            const SizedBox(height: 8),
            Text(
              'Расхождение: ${item.discrepancyPercentage.toStringAsFixed(2)}%',
              style: TextStyle(
                color: item.hasSignificantDiscrepancy ? Colors.red : Colors.blue,
                fontWeight: FontWeight.bold,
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