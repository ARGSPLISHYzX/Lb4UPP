import 'package:hive/hive.dart';

part 'offline_operation.g.dart';

@HiveType(typeId: 0)
enum OperationType {
  @HiveField(0)
  incoming,
  @HiveField(1)
  outgoing,
}

@HiveType(typeId: 1)
class OfflineOperation extends HiveObject {
  @HiveField(0)
  final String id;

  @HiveField(1)
  final OperationType type;

  @HiveField(2)
  final int? productId;

  @HiveField(3)
  final int? batchId;

  @HiveField(4)
  final int? locationId;

  @HiveField(5)
  final int quantity;

  @HiveField(6)
  final DateTime timestamp;

  @HiveField(7)
  final String? documentId;

  OfflineOperation({
    required this.id,
    required this.type,
    this.productId,
    this.batchId,
    this.locationId,
    required this.quantity,
    required this.timestamp,
    this.documentId,
  });
}