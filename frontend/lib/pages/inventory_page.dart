import 'package:flutter/material.dart';

class InventoryPage extends StatelessWidget {
  const InventoryPage({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Инвентаризация'),
      ),
      body: const Center(
        child: Text(
          'Инвентаризация',
          style: TextStyle(fontSize: 24),
        ),
      ),
    );
  }
}