import 'package:flutter/material.dart';

class SmsCodePage extends StatefulWidget {
  const SmsCodePage({Key? key}) : super(key: key);

  @override
  State<SmsCodePage> createState() => _SmsCodePageState();
}

class _SmsCodePageState extends State<SmsCodePage> {
  final _codeController = TextEditingController();

  @override
  void dispose() {
    _codeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Подтверждение по SMS'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text(
              'Введите код из SMS',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            const Text(
              'Мы отправили 6-значный код на ваш номер телефона',
              style: TextStyle(fontSize: 16),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            TextField(
              controller: _codeController,
              keyboardType: TextInputType.number,
              textAlign: TextAlign.center,
              maxLength: 6,
              style: const TextStyle(fontSize: 24),
              decoration: const InputDecoration(
                hintText: '0 0 0 0 0 0',
                border: OutlineInputBorder(),
                counterText: '',
              ),
              onChanged: (value) {
                if (value.length == 6) {
                  // Auto-submit when 6 digits are entered
                  _confirmCode();
                }
              },
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: _confirmCode,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
              ),
              child: const Text('Подтвердить'),
            ),
          ],
        ),
      ),
    );
  }

  void _confirmCode() {
    final code = _codeController.text;
    if (code.length == 6) {
      print('Confirming SMS code: $code');
      // SMS code verification logic would go here
    }
  }
}