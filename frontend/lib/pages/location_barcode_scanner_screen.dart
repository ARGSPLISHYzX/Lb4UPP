import 'package:flutter/material.dart';
import 'package:qr_code_scanner/qr_code_scanner.dart';
import 'location_details_screen.dart';
import '../services/location_service.dart';

class LocationBarcodeScannerScreen extends StatefulWidget {
  const LocationBarcodeScannerScreen({Key? key}) : super(key: key);

  @override
  State<LocationBarcodeScannerScreen> createState() => _LocationBarcodeScannerScreenState();
}

class _LocationBarcodeScannerScreenState extends State<LocationBarcodeScannerScreen> {
  final GlobalKey qrKey = GlobalKey(debugLabel: 'QR');
  Barcode? result;
  QRViewController? controller;
  bool _isLoading = false;
  final LocationService _locationService = LocationService();

  // This is called when a QR/Barcode is scanned
  void _onQRViewCreated(QRViewController controller) {
    this.controller = controller;
    controller.scannedDataStream.listen((scanData) async {
      if (_isLoading) return; // Prevent multiple scans while loading
      
      // Stop the camera after scanning
      controller.pauseCamera();
      
      // Set the result and look up the location
      setState(() {
        result = scanData;
        _isLoading = true;
      });
      
      // Look up the location using the scanned code
      if (result != null && result!.code != null) {
        try {
          final location = await _locationService.getLocationByCode(result!.code!);
          
          // Navigate to location details screen
          Navigator.of(context).push(
            MaterialPageRoute(
              builder: (context) => LocationDetailsScreen(
                scannedCode: result!.code!,
                location: location,
              ),
            ),
          ).then((_) {
            // Resume the camera after returning from location details
            controller.resumeCamera();
            setState(() {
              _isLoading = false;
            });
          });
        } catch (e) {
          print('Error looking up location: $e');
          setState(() {
            _isLoading = false;
          });
          // Show error message
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Ошибка при поиске ячейки'),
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
        title: const Text('Сканер ячейки'),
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
                      borderColor: Colors.blue,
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
                    // Stop the camera and return to the previous screen without result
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