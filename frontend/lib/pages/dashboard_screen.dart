import 'package:flutter/material.dart';
import 'dart:convert';
import 'package:http/http.dart' as http;
import '../services/api_service.dart';

class DashboardData {
  final int totalStocks;
  final int expiredBatches;
  final int recentMovements;

  DashboardData({
    required this.totalStocks,
    required this.expiredBatches,
    required this.recentMovements,
  });

  factory DashboardData.fromJson(Map<String, dynamic> json) {
    return DashboardData(
      totalStocks: json['totalStocks'],
      expiredBatches: json['expiredBatches'],
      recentMovements: json['recentMovements'],
    );
  }
}

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  DashboardData? _data;
  bool _isLoading = true;
  String? _error;
  final ApiService _apiService = ApiService();

  @override
  void initState() {
    super.initState();
    _loadDashboardData();
  }

  Future<void> _loadDashboardData() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      // Load all data concurrently
      final futures = Future.wait([
        _apiService.getTotalStocks(),
        _apiService.getExpiredBatches(),
        _apiService.getRecentMovements(),
      ]);

      final results = await futures;

      setState(() {
        _data = DashboardData(
          totalStocks: results[0],
          expiredBatches: results[1],
          recentMovements: results[2],
        );
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
        _error = 'Ошибка загрузки данных: ${e.toString()}';
      });
    }
  }

  Widget _buildLoadingWidget(String title) {
    return Card(
      elevation: 4,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(
          color: Theme.of(context).colorScheme.outline,
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.surfaceVariant,
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Column(
                children: [
                  LinearProgressIndicator(
                    minHeight: 6,
                  ),
                  SizedBox(height: 12),
                  Text(
                    'Загрузка...',
                    style: TextStyle(
                      fontSize: 16,
                      color: Colors.grey,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildWidgetCard({
    required String title,
    required String content,
    required Color backgroundColor,
    VoidCallback? onTap,
  }) {
    return Card(
      elevation: 4,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(
          color: Theme.of(context).colorScheme.outline,
        ),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Icon(
                    Icons.arrow_forward_ios,
                    size: 16,
                    color: Colors.grey[600],
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: backgroundColor,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Center(
                  child: Text(
                    content,
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                    textAlign: TextAlign.center,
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
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Дашборд'),
      ),
      body: RefreshIndicator(
        onRefresh: _loadDashboardData,
        child: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Добро пожаловать в систему управления складом',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 32),
                
                if (_isLoading) ...[
                  _buildLoadingWidget('Остатки'),
                  const SizedBox(height: 16),
                  _buildLoadingWidget('Просрочка'),
                  const SizedBox(height: 16),
                  _buildLoadingWidget('Движения'),
                ] else if (_error != null) ...[
                  Card(
                    color: Colors.red[100],
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Row(
                        children: [
                          Icon(Icons.error, color: Colors.red[700]),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              _error!,
                              style: TextStyle(color: Colors.red[700]),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  _buildWidgetCard(
                    title: 'Остатки',
                    content: _data?.totalStocks.toString() ?? '0',
                    backgroundColor: Colors.blue[400]!,
                  ),
                  const SizedBox(height: 16),
                  _buildWidgetCard(
                    title: 'Просрочка',
                    content: _data?.expiredBatches.toString() ?? '0',
                    backgroundColor: Colors.orange[400]!,
                  ),
                  const SizedBox(height: 16),
                  _buildWidgetCard(
                    title: 'Движения',
                    content: _data?.recentMovements.toString() ?? '0',
                    backgroundColor: Colors.green[400]!,
                  ),
                ] else ...[
                  _buildWidgetCard(
                    title: 'Остатки',
                    content: _data?.totalStocks.toString() ?? '0',
                    backgroundColor: Colors.blue[400]!,
                    onTap: () {
                      // Navigate to stock report
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Переход к отчёту об остатках')),
                      );
                    },
                  ),
                  const SizedBox(height: 16),
                  _buildWidgetCard(
                    title: 'Просрочка',
                    content: _data?.expiredBatches.toString() ?? '0',
                    backgroundColor: Colors.orange[400]!,
                    onTap: () {
                      // Navigate to expired report
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Переход к отчёту о просроченных товарах')),
                      );
                    },
                  ),
                  const SizedBox(height: 16),
                  _buildWidgetCard(
                    title: 'Движения',
                    content: _data?.recentMovements.toString() ?? '0',
                    backgroundColor: Colors.green[400]!,
                    onTap: () {
                      // Navigate to movement history
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Переход к истории перемещений')),
                      );
                    },
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}