import 'package:flutter/material.dart';
import 'app_shell.dart';

void main() {
  runApp(const WarehouseApp());
}

class WarehouseApp extends StatelessWidget {
  const WarehouseApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Warehouse Management',
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark, // Changed to dark
        primarySwatch: Colors.black, // Changed to black
        scaffoldBackgroundColor: Colors.grey[900], // Added scaffold background
        colorScheme: ColorScheme.fromSeed(
          seedColor: Colors.black,
          brightness: Brightness.dark, // Changed to dark
        ),
      ),
      home: const AppShell(),
      debugShowCheckedModeBanner: false,
    );
  }
}