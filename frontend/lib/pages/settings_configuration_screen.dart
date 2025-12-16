import 'package:flutter/material.dart';
import '../services/api_service.dart';

class SettingsConfigurationScreen extends StatefulWidget {
  const SettingsConfigurationScreen({Key? key}) : super(key: key);

  @override
  State<SettingsConfigurationScreen> createState() => _SettingsConfigurationScreenState();
}

class _SettingsConfigurationScreenState extends State<SettingsConfigurationScreen> {
  final _formKey = GlobalKey<FormState>();
  final _inventoryToleranceController = TextEditingController();
  final _lowStockThresholdController = TextEditingController();
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadCurrentSettings();
  }

  Future<void> _loadCurrentSettings() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final settings = await apiService.get('/api/settings');
      if (settings['inventoryTolerance'] != null) {
        _inventoryToleranceController.text = settings['inventoryTolerance'].toString();
      }
      if (settings['lowStockThreshold'] != null) {
        _lowStockThresholdController.text = settings['lowStockThreshold'].toString();
      }
    } catch (e) {
      setState(() {
        _error = 'Ошибка загрузки настроек: ${e.toString()}';
      });
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _saveSettings() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      final response = await apiService.patch('/api/settings', {
        'inventoryTolerance': double.tryParse(_inventoryToleranceController.text) ?? 0.05,
        'lowStockThreshold': int.tryParse(_lowStockThresholdController.text) ?? 10,
      });

      if (response.statusCode == 200) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Настройки успешно сохранены'),
            backgroundColor: Colors.green,
          ),
        );
      } else {
        throw Exception('Failed to save settings: ${response.statusCode}');
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка сохранения настроек: $e'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Настройки системы'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Text(
                    _error!,
                    style: const TextStyle(color: Colors.red),
                  ),
                )
              : Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Настройки системы',
                          style: TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 16),
                        
                        // Inventory tolerance field
                        TextFormField(
                          controller: _inventoryToleranceController,
                          keyboardType: TextInputType.numberWithOptions(decimal: true),
                          decoration: const InputDecoration(
                            labelText: 'Допустимое расхождение при инвентаризации (например, 0.05 = 5%)',
                            border: OutlineInputBorder(),
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Пожалуйста, введите значение';
                            }
                            final number = double.tryParse(value);
                            if (number == null) {
                              return 'Пожалуйста, введите действительное число';
                            }
                            if (number < 0 || number > 1) {
                              return 'Значение должно быть от 0 до 1';
                            }
                            return null;
                          },
                        ),
                        
                        const SizedBox(height: 16),
                        
                        // Low stock threshold field
                        TextFormField(
                          controller: _lowStockThresholdController,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(
                            labelText: 'Порог низкого остатка (единиц)',
                            border: OutlineInputBorder(),
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Пожалуйста, введите значение';
                            }
                            final number = int.tryParse(value);
                            if (number == null) {
                              return 'Пожалуйста, введите действительное целое число';
                            }
                            if (number < 0) {
                              return 'Значение не может быть отрицательным';
                            }
                            return null;
                          },
                        ),
                        
                        const SizedBox(height: 24),
                        
                        SizedBox(
                          width: double.infinity,
                          height: 50,
                          child: ElevatedButton(
                            onPressed: _isLoading ? null : _saveSettings,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Theme.of(context).primaryColor,
                              foregroundColor: Colors.white,
                            ),
                            child: _isLoading
                                ? const CircularProgressIndicator()
                                : const Text(
                                    'Сохранить настройки',
                                    style: TextStyle(fontSize: 16),
                                  ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
    );
  }

  @override
  void dispose() {
    _inventoryToleranceController.dispose();
    _lowStockThresholdController.dispose();
    super.dispose();
  }
}