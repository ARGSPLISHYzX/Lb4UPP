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
  bool _hasExcessiveDiscrepancies = false;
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
        _checkForExcessiveDiscrepancies();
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

  void _checkForExcessiveDiscrepancies() {
    bool hasExcessive = false;
    for (final item in _items) {
      if (item.hasSignificantDiscrepancy) {
        hasExcessive = true;
        break;
      }
    }
    setState(() {
      _hasExcessiveDiscrepancies = hasExcessive;
      if (_hasExcessiveDiscrepancies) {
        // Show notification about significant discrepancy
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Обнаружено расхождение >5%. Требуется подтверждение администратора'),
            backgroundColor: Colors.orange,
          ),
        );
      }
    });
  }

  void _updateItemQuantity(int index, String value) {
    final quantity = int.tryParse(value) ?? 0;
    setState(() {
      _items[index].actualQuantity = quantity;
      _checkForExcessiveDiscrepancies(); // Recheck when quantities change
    });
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
                  child: Column(
                    children: [
                      Expanded(
                        child: ListView.builder(
                          itemCount: _items.length,
                          itemBuilder: (context, index) {
                            final item = _items[index];
                            return _buildItemCard(item, index);
                          },
                        ),
                      ),
                      
                      // Finish button at the bottom
                      Container(
                        padding: const EdgeInsets.all(16.0),
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _hasExcessiveDiscrepancies ? null : () {_finishInventory();}, // Disable if discrepancies are excessive
                          style: ElevatedButton.styleFrom(
                            backgroundColor: _hasExcessiveDiscrepancies ? Colors.grey : Colors.green,
                            padding: const EdgeInsets.symmetric(vertical: 16),
                          ),
                          child: Text(
                            _hasExcessiveDiscrepancies 
                              ? 'ЗАВЕРШИТЬ (БЛОКИРОВАН)' 
                              : 'ЗАВЕРШИТЬ ИНВЕНТАРИЗАЦИЮ',
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
    );
  }

  Widget _buildItemCard(InventoryItem item, int index) {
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
                _updateItemQuantity(index, value);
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

  void _finishInventory() {
    // Logic to finish inventory check
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Подтверждение'),
          content: const Text('Вы уверены, что хотите завершить инвентаризацию?'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop(); // Close dialog
              },
              child: const Text('Отмена'),
            ),
            ElevatedButton(
              onPressed: () {
                // Actually finish the inventory check
                _confirmFinishInventory();
                Navigator.of(context).pop(); // Close dialog
              },
              child: const Text('Завершить'),
            ),
          ],
        );
      },
    );
  }

  void _confirmFinishInventory() {
    // This would typically send the inventory check data to the backend
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Инвентаризация успешно завершена'),
        backgroundColor: Colors.green,
      ),
    );
  }
}