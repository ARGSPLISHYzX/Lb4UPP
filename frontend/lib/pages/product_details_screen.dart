import 'package:flutter/material.dart';
import '../services/product_service.dart';

class ProductDetailsScreen extends StatelessWidget {
  final String scannedCode;
  final Product? product;

  const ProductDetailsScreen({
    Key? key,
    required this.scannedCode,
    this.product,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    if (product == null) {
      // Product not found
      return Scaffold(
        appBar: AppBar(
          title: const Text('Товар не найден'),
        ),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.error_outline,
                color: Colors.red,
                size: 64,
              ),
              const SizedBox(height: 16),
              Text(
                'Товар с артикулом "$scannedCode" не найден',
                style: const TextStyle(fontSize: 18),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () {
                  Navigator.of(context).pop();
                },
                child: const Text('Повторить сканирование'),
              ),
            ],
          ),
        ),
      );
    }

    // Product found
    return Scaffold(
      appBar: AppBar(
        title: const Text('Информация о товаре'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Найден товар:',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    _buildInfoRow('Артикул:', product!.sku),
                    _buildInfoRow('Наименование:', product!.name),
                    _buildInfoRow('Категория:', product!.category),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            Center(
              child: ElevatedButton(
                onPressed: () {
                  // This could be used to proceed with some operation
                  Navigator.of(context).pop({'product': product, 'scannedCode': scannedCode});
                },
                child: const Text('Продолжить'),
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
            width: 100,
            child: Text(
              label,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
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