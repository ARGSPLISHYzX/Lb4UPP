import 'package:flutter/material.dart';

class ReceivingGoodsScreen extends StatefulWidget {
  const ReceivingGoodsScreen({Key? key}) : super(key: key);

  @override
  State<ReceivingGoodsScreen> createState() => _ReceivingGoodsScreenState();
}

class _ReceivingGoodsScreenState extends State<ReceivingGoodsScreen> {
  final TextEditingController _actualQuantityController = TextEditingController();
  String _selectedProduct = '';
  String _selectedLocation = '';
  int _expectedQuantity = 100; // This would come from the document
  int _actualQuantity = 0;
  bool _hasDiscrepancy = false;

  @override
  void initState() {
    super.initState();
    _actualQuantityController.addListener(_onQuantityChanged);
  }

  void _onQuantityChanged() {
    setState(() {
      _actualQuantity = int.tryParse(_actualQuantityController.text) ?? 0;
      _hasDiscrepancy = _actualQuantity != _expectedQuantity;
    });
  }

  @override
  void dispose() {
    _actualQuantityController.removeListener(_onQuantityChanged);
    _actualQuantityController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Приём товара'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Информация о товаре:',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            _buildInfoCard('Товар:', _selectedProduct.isEmpty ? 'Не выбран' : _selectedProduct),
            const SizedBox(height: 16),
            
            const Text(
              'Местоположение:',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            _buildInfoCard('Ячейка:', _selectedLocation.isEmpty ? 'Не выбрана' : _selectedLocation),
            const SizedBox(height: 16),
            
            const Text(
              'Количество:',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            
            // Actual quantity text field with number input
            TextField(
              controller: _actualQuantityController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: 'Фактическое количество',
                hintText: 'Введите количество',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),
            
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: _hasDiscrepancy ? Colors.orange[100] : Colors.green[100],
                      border: Border.all(
                        color: _hasDiscrepancy ? Colors.orange : Colors.green,
                      ),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Ожидаемое: $_expectedQuantity',
                          style: const TextStyle(fontSize: 16),
                        ),
                        Text(
                          'Фактическое: $_actualQuantity',
                          style: const TextStyle(fontSize: 16),
                        ),
                        Text(
                          'Разница: ${_actualQuantity - _expectedQuantity}',
                          style: TextStyle(
                            fontSize: 16,
                            color: _hasDiscrepancy 
                              ? (_actualQuantity > _expectedQuantity ? Colors.green : Colors.red) 
                              : Colors.black,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            
            const Spacer(),
            
            // Conditional button based on discrepancy
            Center(
              child: _hasDiscrepancy
                  ? ElevatedButton(
                      onPressed: _actualQuantity > 0 ? _confirmDiscrepancy : null,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.orange,
                      ),
                      child: const Text('Подтвердить расхождение'),
                    )
                  : ElevatedButton(
                      onPressed: _actualQuantity > 0 && _actualQuantity == _expectedQuantity
                          ? _confirmReceiving
                          : null,
                      child: const Text('Записать приём'),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoCard(String label, String value) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          Text(
            label,
            style: const TextStyle(
              fontWeight: FontWeight.bold,
              fontSize: 16,
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontSize: 16),
            ),
          ),
          IconButton(
            icon: const Icon(Icons.edit),
            onPressed: () {
              // Handle edit action - could be scanning or selection
              _handleEdit(label);
            },
          ),
        ],
      ),
    );
  }

  void _handleEdit(String label) {
    if (label.contains('Товар')) {
      // Navigate to product scanner
      print('Navigate to product scanner');
    } else if (label.contains('Ячейка')) {
      // Navigate to location scanner
      print('Navigate to location scanner');
    }
  }

  void _confirmDiscrepancy() {
    // Show discrepancy confirmation dialog
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Подтверждение расхождения'),
        content: Text(
          'Обнаружено расхождение:\n'
          'Ожидаемое: $_expectedQuantity\n'
          'Фактическое: $_actualQuantity\n'
          'Разница: ${_actualQuantity - _expectedQuantity}',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Отмена'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              _sendToServer();
            },
            child: const Text('Подтвердить'),
          ),
        ],
      ),
    );
  }

  void _confirmReceiving() {
    // Show confirmation dialog for normal receiving
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Подтверждение'),
        content: Text(
          'Записать приём товара?\n'
          'Товар: $_selectedProduct\n'
          'Ячейка: $_selectedLocation\n'
          'Количество: $_actualQuantity',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Отмена'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              _sendToServer();
            },
            child: const Text('Подтвердить'),
          ),
        ],
      ),
    );
  }

  void _sendToServer() {
    // This would send data to the server
    String action = _hasDiscrepancy ? 'расхождение' : 'приём';
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Данные о $action отправлены на сервер'),
        backgroundColor: _hasDiscrepancy ? Colors.orange : Colors.green,
      ),
    );
  }
}