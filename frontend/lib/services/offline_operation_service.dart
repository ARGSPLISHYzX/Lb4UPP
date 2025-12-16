import 'package:hive/hive.dart';
import '../models/offline_operation.dart';

class OfflineOperationService {
  static const String boxName = 'offline_operations';
  late Box<OfflineOperation> _box;

  Future<void> init() async {
    await Hive.initFlutter();
    Hive.registerAdapter(OfflineOperationAdapter());
    Hive.registerAdapter(OperationTypeAdapter());
    _box = await Hive.openBox<OfflineOperation>(boxName);
  }

  Future<void> addOperation(OfflineOperation operation) async {
    await _box.add(operation);
  }

  Future<List<OfflineOperation>> getAllOperations() async {
    return _box.values.toList();
  }

  Future<void> removeOperationAt(int index) async {
    await _box.deleteAt(index);
  }

  Future<void> clearAllOperations() async {
    await _box.clear();
  }

  Future<int> getOperationCount() async {
    return _box.length;
  }

  Stream<BoxEvent> get watchBox => _box.watch();
}