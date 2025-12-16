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
  int _actualQuantity = 0;

  @override
  void dispose() {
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
              onChanged: (value) {
                setState(() {
                  _actualQuantity = int.tryParse(value) ?? 0;
                });
              },
            ),
            const SizedBox(height: 16),
            
            Align(
              alignment: Alignment.center,
              child: Text(
                'Ожидаемое количество: 100', // This would typically come from the document
                style: const TextStyle(fontSize: 16),
              ),
            ),
            
            const Spacer(),
            
            Center(
              child: ElevatedButton(
                onPressed: _actualQuantity > 0 
                  ? () {
                      // Process receiving with the actual quantity
                      _processReceiving();
                    } 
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

  void _processReceiving() {
    // Handle the receiving process
    print('Processing receiving for: $_selectedProduct at $_selectedLocation with $_actualQuantity items');
    
    // Show confirmation dialog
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
              // Actual processing would happen here
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Приём товара записан'),
                  backgroundColor: Colors.green,
                ),
              );
            },
            child: const Text('Подтвердить'),
          ),
        ],
      ),
    );
  }
}