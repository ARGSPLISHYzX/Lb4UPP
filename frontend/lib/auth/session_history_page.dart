import 'package:flutter/material.dart';

class SessionHistoryPage extends StatelessWidget {
  const SessionHistoryPage({Key? key}) : super(key: key);

  // Mock data for session history
  final List<Map<String, String>> sessionData = [
    {
      'date': '2023-12-15 10:30:22',
      'ip': '192.168.1.100',
      'result': 'Успешно',
    },
    {
      'date': '2023-12-15 09:15:45',
      'ip': '192.168.1.100',
      'result': 'Успешно',
    },
    {
      'date': '2023-12-14 22:45:11',
      'ip': '203.0.113.45',
      'result': 'Неудачно',
    },
    {
      'date': '2023-12-14 14:20:33',
      'ip': '192.168.1.100',
      'result': 'Успешно',
    },
    {
      'date': '2023-12-13 16:55:07',
      'ip': '198.51.100.23',
      'result': 'Успешно',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('История сессий'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(8.0),
        child: DataTable(
          columns: const [
            DataColumn(
              label: Text(
                'Дата',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
            DataColumn(
              label: Text(
                'IP',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
            DataColumn(
              label: Text(
                'Результат',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ],
          rows: sessionData.map(
            (session) {
              return DataRow(
                cells: [
                  DataCell(
                    Text(session['date'] ?? ''),
                  ),
                  DataCell(
                    Text(session['ip'] ?? ''),
                  ),
                  DataCell(
                    Text(
                      session['result'] ?? '',
                      style: TextStyle(
                        color: session['result'] == 'Успешно'
                            ? Colors.green
                            : Colors.red,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              );
            },
          ).toList(),
        ),
      ),
    );
  }
}