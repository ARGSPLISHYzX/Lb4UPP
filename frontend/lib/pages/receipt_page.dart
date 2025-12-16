import 'package:flutter/material.dart';

class ReceiptPage extends StatelessWidget {
  const ReceiptPage({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Приход'),
      ),
      body: const Center(
        child: Text(
          'Приход',
          style: TextStyle(fontSize: 24),
        ),
      ),
    );
  }
}