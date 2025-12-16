import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/report_service.dart';

class InventoryCountScreen extends StatefulWidget {
  const InventoryCountScreen({Key? key}) : super(key: key);

  @override
  _InventoryCountScreenState createState() => _InventoryCountScreenState();
}

class _InventoryCountScreenState extends State<InventoryCountScreen> {
  final ReportService _reportService = ReportService();
  final TextEditingController _dateFromController = TextEditingController();
  final TextEditingController _dateToController = TextEditingController();
  final List<String> _formats = ['xlsx', 'csv', 'pdf'];
  String _selectedFormat = 'xlsx';
  int? _selectedWarehouseId;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    // Initialize date fields to today
    final now = DateTime.now();
    _dateFromController.text = DateFormat('yyyy-MM-dd').format(now);
    _dateToController.text = DateFormat('yyyy-MM-dd').format(now);
  }

  @override
  void dispose() {
    _dateFromController.dispose();
    _dateToController.dispose();
    super.dispose();
  }

  Future<void> _selectDate(TextEditingController controller) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime(2000),
      lastDate: DateTime(2101),
    );
    if (picked != null) {
      controller.text = DateFormat('yyyy-MM-dd').format(picked);
    }
  }

  Future<void> _downloadReport() async {
    if (_isLoading) return;

    setState(() {
      _isLoading = true;
    });

    try {
      await _reportService.downloadInventoryCountReport(
        warehouseId: _selectedWarehouseId,
        dateFrom: _dateFromController.text,
        dateTo: _dateToController.text,
        format: _selectedFormat,
      );

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Отчёт успешно скачан в формате $_selectedFormat'),
          backgroundColor: Colors.green,
        ),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка при скачивании отчёта: $e'),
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
        title: const Text('Инвентаризационная опись'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Формирование инвентаризационной описи',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 24),
            
            // Warehouse selection
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Выберите склад:',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<int>(
                      value: _selectedWarehouseId,
                      hint: const Text('Все склады'),
                      items: const [
                        DropdownMenuItem(
                          value: null,
                          child: Text('Все склады'),
                        ),
                        DropdownMenuItem(
                          value: 1,
                          child: Text('Основной склад'),
                        ),
                        DropdownMenuItem(
                          value: 2,
                          child: Text('Резервный склад'),
                        ),
                      ],
                      onChanged: (value) {
                        setState(() {
                          _selectedWarehouseId = value;
                        });
                      },
                      decoration: const InputDecoration(
                        border: OutlineInputBorder(),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Date range selection
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Выберите диапазон дат:',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 8),
                    
                    // Date from
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _dateFromController,
                            readOnly: true,
                            decoration: const InputDecoration(
                              labelText: 'С',
                              border: OutlineInputBorder(),
                            ),
                            onTap: () => _selectDate(_dateFromController),
                          ),
                        ),
                        const SizedBox(width: 16),
                        
                        // Date to
                        Expanded(
                          child: TextField(
                            controller: _dateToController,
                            readOnly: true,
                            decoration: const InputDecoration(
                              labelText: 'По',
                              border: OutlineInputBorder(),
                            ),
                            onTap: () => _selectDate(_dateToController),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Format selection
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Формат файла:',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<String>(
                      value: _selectedFormat,
                      items: _formats
                          .map((format) => DropdownMenuItem(
                                value: format,
                                child: Text(format.toUpperCase()),
                              ))
                          .toList(),
                      onChanged: (value) {
                        setState(() {
                          _selectedFormat = value!;
                        });
                      },
                      decoration: const InputDecoration(
                        border: OutlineInputBorder(),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Download button
            SizedBox(
              height: 50,
              child: ElevatedButton(
                onPressed: _isLoading ? null : _downloadReport,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Colors.white,
                ),
                child: _isLoading
                    ? const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          ),
                          SizedBox(width: 12),
                          Text('Загрузка...'),
                        ],
                      )
                    : const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.download),
                          SizedBox(width: 8),
                          Text(
                            'Скачать инвентаризационную опись',
                            style: TextStyle(fontSize: 16),
                          ),
                        ],
                      ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}