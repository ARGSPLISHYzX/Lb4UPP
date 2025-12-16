import 'package:flutter/material.dart';
import 'package:qr_code_scanner/qr_code_scanner.dart';
import 'location_barcode_scanner_screen.dart';
import '../services/inventory_check_service.dart';
import '../pages/inventory_items_screen.dart';

class InventoryScanScreen extends StatefulWidget {
  final int inventoryCheckId;

  const InventoryScanScreen({
    Key? key,
    required this.inventoryCheckId,
  }) : super(key: key);

  @override
  State<InventoryScanScreen> createState() => _InventoryScanScreenState();
}

class _InventoryScanScreenState extends State<InventoryScanScreen> {
  final GlobalKey qrKey = GlobalKey(debugLabel: 'QR');
  Barcode? result;
  QRViewController? controller;
  bool _isLoading = false;
  final InventoryCheckService _inventoryCheckService = InventoryCheckService();

  // This is called when a QR/Barcode is scanned
  void _onQRViewCreated(QRViewController controller) {
    this.controller = controller;
    controller.scannedDataStream.listen((scanData) async {
      if (_isLoading) return; // Prevent multiple scans while loading
      
      // Stop the camera after scanning
      controller.pauseCamera();
      
      setState(() {
        result = scanData;
        _isLoading = true;
      });
      
      // Process the scanned location code
      if (result != null && result!.code != null) {
        try {
          // Navigate to inventory items screen for this location
          Navigator.of(context).push(
            MaterialPageRoute(
              builder: (context) => InventoryItemsScreen(
                inventoryCheckId: widget.inventoryCheckId,
                locationCode: result!.code!,
              ),
            ),
          ).then((_) {
            // Resume the camera after returning from inventory items
            controller.resumeCamera();
            setState(() {
              _isLoading = false;
            });
          });
        } catch (e) {
          print('Error processing location: $e');
          setState(() {
            _isLoading = false;
          });
          // Show error message
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Ошибка при обработке ячейки'),
              backgroundColor: Colors.red,
            ),
          );
          // Resume camera to allow rescan
          controller.resumeCamera();
        }
      } else {
        setState(() {
          _isLoading = false;
        });
        controller.resumeCamera(); // Resume camera for rescan
      }
    });
  }

  @override
  void dispose() {
    controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Сканирование ячейки'),
      ),
      body: Column(
        children: [
          Expanded(
            flex: 5,
            child: _isLoading
                ? const Center(
                    child: CircularProgressIndicator(),
                  )
                : QRView(
                    key: qrKey,
                    onQRViewCreated: _onQRViewCreated,
                    overlay: QrScannerOverlayShape(
                      borderColor: Colors.red,
                      borderRadius: 10,
                      borderLength: 30,
                      borderWidth: 10,
                      cutOutSize: 300,
                    ),
                  ),
          ),
          Expanded(
            flex: 1,
            child: Center(
              child: Container(
                margin: const EdgeInsets.all(20),
                child: ElevatedButton(
                  onPressed: () async {
                    // Stop the camera and return to the previous screen
                    await controller?.stopCamera();
                    Navigator.of(context).pop();
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.red,
                  ),
                  child: const Text(
                    'Отмена',
                    style: TextStyle(color: Colors.white),
                  ),
                ),
              ),
            ),
          )
        ],
      ),
    );
  }
}