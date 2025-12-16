import 'package:flutter/material.dart';

class ExpensePage extends StatelessWidget {
  const ExpensePage({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Расход'),
      ),
      body: const Center(
        child: Text(
          'Расход',
          style: TextStyle(fontSize: 24),
        ),
      ),
    );
  }
}