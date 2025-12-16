import 'package:flutter/material.dart';
import '../services/api_service.dart';

class WarehouseNode {
  final int id;
  final String name;
  final String? address;
  final String? code;
  final String type; // 'warehouse', 'zone', or 'location'
  List<WarehouseNode> children;
  bool isExpanded;

  WarehouseNode({
    required this.id,
    required this.name,
    this.address,
    this.code,
    required this.type,
    required this.children,
    this.isExpanded = false,
  });
}

class WarehousesLocationsScreen extends StatefulWidget {
  const WarehousesLocationsScreen({Key? key}) : super(key: key);

  @override
  _WarehousesLocationsScreenState createState() => _WarehousesLocationsScreenState();
}

class _WarehousesLocationsScreenState extends State<WarehousesLocationsScreen> {
  final ApiService _apiService = ApiService();
  List<WarehouseNode> _nodes = [];
  bool _isLoading = true;
  String? _error;

  // Form controllers
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _addressController = TextEditingController();
  final TextEditingController _codeController = TextEditingController();
  final TextEditingController _typeController = TextEditingController();

  // Selected node for editing/creating
  WarehouseNode? _selectedNode;
  bool _isEditing = false;
  bool _isCreating = false;

  @override
  void initState() {
    super.initState();
    _loadWarehousesAndLocations();
  }

  Future<void> _loadWarehousesAndLocations() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      // First, get all warehouses
      final warehousesResponse = await _apiService.get('/api/warehouses');
      
      if (warehousesResponse.statusCode == 200) {
        final List<dynamic> warehousesData = warehousesResponse.data;
        final List<WarehouseNode> warehouseNodes = [];

        for (final warehouseData in warehousesData) {
          final warehouseNode = WarehouseNode(
            id: warehouseData['id'],
            name: warehouseData['name'] ?? 'Unknown',
            address: warehouseData['address'],
            code: null,
            type: 'warehouse',
            children: [],
          );

          // Get zones for this warehouse
          final zonesResponse = await _apiService.get('/api/zones?warehouseId=${warehouseData['id']}');
          
          if (zonesResponse.statusCode == 200) {
            final List<dynamic> zonesData = zonesResponse.data;
            
            for (final zoneData in zonesData) {
              final zoneNode = WarehouseNode(
                id: zoneData['id'],
                name: zoneData['name'] ?? 'Unknown',
                address: null,
                code: null,
                type: 'zone',
                children: [],
              );

              // Get locations for this zone
              final locationsResponse = await _apiService.get('/api/locations?zoneId=${zoneData['id']}');
              
              if (locationsResponse.statusCode == 200) {
                final List<dynamic> locationsData = locationsResponse.data;
                final List<WarehouseNode> locationNodes = locationsData.map((loc) {
                  return WarehouseNode(
                    id: loc['id'],
                    name: loc['code'] ?? 'Unknown',
                    address: null,
                    code: loc['code'],
                    type: 'location',
                    children: [],
                  );
                }).toList();

                zoneNode.children.addAll(locationNodes);
              }

              warehouseNode.children.add(zoneNode);
            }
          }

          warehouseNodes.add(warehouseNode);
        }

        setState(() {
          _nodes = warehouseNodes;
          _isLoading = false;
        });
      } else {
        throw Exception('Failed to load warehouses: ${warehousesResponse.statusCode}');
      }
    } catch (e) {
      setState(() {
        _error = 'Error loading warehouses and locations: $e';
        _isLoading = false;
      });
    }
  }

  void _toggleNodeExpansion(WarehouseNode node) {
    setState(() {
      node.isExpanded = !node.isExpanded;
    });
  }

  void _showCreateDialog(WarehouseNode? parentNode) {
    _resetForm();
    _isCreating = true;
    _selectedNode = parentNode;

    // Set the type based on parent
    if (parentNode == null) {
      _typeController.text = 'warehouse';
    } else if (parentNode.type == 'warehouse') {
      _typeController.text = 'zone';
    } else if (parentNode.type == 'zone') {
      _typeController.text = 'location';
    }

    showDialog(
      context: context,
      builder: (context) => _buildFormDialog('Создать'),
    );
  }

  void _showEditDialog(WarehouseNode node) {
    _resetForm();
    _isEditing = true;
    _selectedNode = node;

    _nameController.text = node.name;
    if (node.address != null) _addressController.text = node.address!;
    if (node.code != null) _codeController.text = node.code!;
    _typeController.text = node.type;

    showDialog(
      context: context,
      builder: (context) => _buildFormDialog('Изменить'),
    );
  }

  Widget _buildFormDialog(String title) {
    return AlertDialog(
      title: Text(title),
      content: SizedBox(
        width: double.maxFinite,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: 'Название'),
            ),
            const SizedBox(height: 8),
            
            if (_typeController.text == 'warehouse')
              TextField(
                controller: _addressController,
                decoration: const InputDecoration(labelText: 'Адрес'),
              ),
            
            if (_typeController.text == 'location')
              TextField(
                controller: _codeController,
                decoration: const InputDecoration(labelText: 'Код ячейки'),
              ),
            
            const SizedBox(height: 16),
            
            Text(
              'Тип: ${_typeController.text}',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Отмена'),
        ),
        ElevatedButton(
          onPressed: _isEditing ? _updateNode : _createNode,
          child: Text(_isEditing ? 'Сохранить' : 'Создать'),
        ),
      ],
    );
  }

  Future<void> _createNode() async {
    try {
      Map<String, dynamic> requestBody = {
        'name': _nameController.text,
      };

      String endpoint = '';
      if (_typeController.text == 'warehouse') {
        requestBody['address'] = _addressController.text;
        endpoint = '/api/warehouses';
      } else if (_typeController.text == 'zone') {
        requestBody['warehouseId'] = _selectedNode?.id;
        endpoint = '/api/zones';
      } else if (_typeController.text == 'location') {
        requestBody['code'] = _codeController.text;
        requestBody['zoneId'] = _selectedNode?.id;
        endpoint = '/api/locations';
      }

      final response = await _apiService.post(endpoint, requestBody);
      
      if (response.statusCode == 201) {
        Navigator.of(context).pop();
        await _loadWarehousesAndLocations();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Объект успешно создан'),
            backgroundColor: Colors.green,
          ),
        );
      } else {
        throw Exception('Failed to create: ${response.statusCode}');
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка создания: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  Future<void> _updateNode() async {
    if (_selectedNode == null) return;

    try {
      Map<String, dynamic> requestBody = {
        'name': _nameController.text,
      };

      String endpoint = '';
      if (_selectedNode!.type == 'warehouse') {
        requestBody['address'] = _addressController.text;
        endpoint = '/api/warehouses/${_selectedNode!.id}';
      } else if (_selectedNode!.type == 'zone') {
        endpoint = '/api/zones/${_selectedNode!.id}';
      } else if (_selectedNode!.type == 'location') {
        requestBody['code'] = _codeController.text;
        endpoint = '/api/locations/${_selectedNode!.id}';
      }

      final response = await _apiService.put(endpoint, requestBody);
      
      if (response.statusCode == 200) {
        Navigator.of(context).pop();
        await _loadWarehousesAndLocations();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Объект успешно обновлен'),
            backgroundColor: Colors.green,
          ),
        );
      } else {
        throw Exception('Failed to update: ${response.statusCode}');
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка обновления: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  Future<void> _deleteNode(WarehouseNode node) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Подтверждение'),
        content: Text('Вы действительно хотите удалить ${node.name}?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Отмена'),
          ),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Удалить'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      try {
        String endpoint = '';
        if (node.type == 'warehouse') {
          endpoint = '/api/warehouses/${node.id}';
        } else if (node.type == 'zone') {
          endpoint = '/api/zones/${node.id}';
        } else if (node.type == 'location') {
          endpoint = '/api/locations/${node.id}';
        }

        final response = await _apiService.delete(endpoint);
        
        if (response.statusCode == 200) {
          await _loadWarehousesAndLocations();
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Объект успешно удален'),
              backgroundColor: Colors.green,
            ),
          );
        } else {
          throw Exception('Failed to delete: ${response.statusCode}');
        }
      } catch (e) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Ошибка удаления: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  void _resetForm() {
    _nameController.clear();
    _addressController.clear();
    _codeController.clear();
  }

  Widget _buildTree() {
    return ListView.builder(
      itemCount: _nodes.length,
      itemBuilder: (context, index) {
        return _buildTreeNode(_nodes[index], 0);
      },
    );
  }

  Widget _buildTreeNode(WarehouseNode node, int depth) {
    final childrenWidgets = <Widget>[];

    if (node.isExpanded && node.children.isNotEmpty) {
      for (final child in node.children) {
        childrenWidgets.add(_buildTreeNode(child, depth + 1));
      }
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          margin: EdgeInsets.only(left: depth * 20),
          child: Card(
            child: ExpansionTile(
              initiallyExpanded: node.isExpanded,
              onExpansionChanged: (expanded) {
                setState(() {
                  node.isExpanded = expanded;
                });
              },
              leading: Icon(
                node.type == 'warehouse' 
                    ? Icons.warehouse_outlined
                    : node.type == 'zone'
                        ? Icons.layers_outlined
                        : Icons.storefront_outlined,
              ),
              title: Text(
                node.name,
                style: TextStyle(
                  fontWeight: FontWeight.w600,
                ),
              ),
              subtitle: Text(
                node.type == 'warehouse' && node.address != null
                    ? node.address!
                    : node.type == 'location' && node.code != null
                        ? 'Код: ${node.code}'
                        : node.type[0].toUpperCase() + node.type.substring(1),
              ),
              children: childrenWidgets,
              trailing: PopupMenuButton<String>(
                icon: const Icon(Icons.more_vert),
                itemBuilder: (context) => [
                  PopupMenuItem(
                    value: 'edit',
                    child: const Text('Изменить'),
                  ),
                  PopupMenuItem(
                    value: 'delete',
                    child: const Text('Удалить'),
                  ),
                  if (node.type != 'location')  // Allow creating child only for warehouses and zones
                    PopupMenuItem(
                      value: 'add',
                      child: Text(
                        node.type == 'warehouse' 
                            ? 'Добавить зону' 
                            : 'Добавить ячейку',
                      ),
                    ),
                ],
                onSelected: (value) {
                  if (value == 'edit') {
                    _showEditDialog(node);
                  } else if (value == 'delete') {
                    _deleteNode(node);
                  } else if (value == 'add') {
                    _showCreateDialog(node);
                  }
                },
              ),
            ),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Склады и ячейки'),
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
              : Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Row(
                        children: [
                          ElevatedButton.icon(
                            onPressed: () => _showCreateDialog(null), // Create new warehouse
                            icon: const Icon(Icons.add),
                            label: const Text('Создать склад'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.blue,
                              foregroundColor: Colors.white,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: RefreshIndicator(
                        onRefresh: _loadWarehousesAndLocations,
                        child: _buildTree(),
                      ),
                    ),
                  ],
                ),
    );
  }

  @override
  void dispose() {
    _nameController.dispose();
    _addressController.dispose();
    _codeController.dispose();
    _typeController.dispose();
    super.dispose();
  }
}