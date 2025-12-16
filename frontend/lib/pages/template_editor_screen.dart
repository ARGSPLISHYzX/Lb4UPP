import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class TemplateEditorScreen extends StatefulWidget {
  const TemplateEditorScreen({Key? key}) : super(key: key);

  @override
  State<TemplateEditorScreen> createState() => _TemplateEditorScreenState();
}

class _TemplateEditorScreenState extends State<TemplateEditorScreen> {
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _contentController = TextEditingController();
  String _selectedType = 'inventory_act';
  List<TemplateDocument> _templates = [];
  bool _isLoading = true;
  String? _error;
  bool _isEditing = false;
  int? _editingTemplateId;

  static const List<String> _templateTypes = [
    'inventory_act',
    'incoming_invoice',
    'outgoing_invoice',
    'receipt_note',
    'expense_note',
  ];

  @override
  void initState() {
    super.initState();
    _loadTemplates();
  }

  Future<void> _loadTemplates() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final response = await http.get(
        Uri.parse('http://localhost:3000/api/templates'),
        headers: {'Content-Type': 'application/json'},
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        setState(() {
          _templates = data.map((json) => TemplateDocument.fromJson(json)).toList();
          _isLoading = false;
        });
      } else {
        throw Exception('Failed to load templates: ${response.statusCode}');
      }
    } catch (e) {
      setState(() {
        _error = 'Ошибка загрузки шаблонов: ${e.toString()}';
        _isLoading = false;
      });
    }
  }

  Future<void> _saveTemplate() async {
    if (_nameController.text.isEmpty || _contentController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Пожалуйста, заполните все поля'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    try {
      final templateData = {
        'name': _nameController.text,
        'templateType': _selectedType,
        'content': _contentController.text,
      };

      http.Response response;
      if (_isEditing && _editingTemplateId != null) {
        response = await http.patch(
          Uri.parse('http://localhost:3000/api/templates/${_editingTemplateId}'),
          headers: {'Content-Type': 'application/json'},
          body: json.encode(templateData),
        );
      } else {
        response = await http.post(
          Uri.parse('http://localhost:3000/api/templates'),
          headers: {'Content-Type': 'application/json'},
          body: json.encode(templateData),
        );
      }

      if (response.statusCode == 200 || response.statusCode == 201) {
        _clearForm();
        await _loadTemplates();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(_isEditing ? 'Шаблон обновлен' : 'Шаблон создан'),
            backgroundColor: Colors.green,
          ),
        );
      } else {
        throw Exception('Failed to save template: ${response.statusCode}');
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Ошибка сохранения шаблона: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  void _editTemplate(TemplateDocument template) {
    _nameController.text = template.name;
    _contentController.text = template.content;
    setState(() {
      _selectedType = template.templateType;
      _isEditing = true;
      _editingTemplateId = template.id;
    });
    // Scroll to the editor
    Scrollable.ensureVisible(
      _nameFieldKey.currentContext!,
      duration: const Duration(milliseconds: 300),
    );
  }

  void _clearForm() {
    _nameController.clear();
    _contentController.clear();
    setState(() {
      _selectedType = 'inventory_act';
      _isEditing = false;
      _editingTemplateId = null;
    });
  }

  final GlobalKey _nameFieldKey = GlobalKey();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Редактор шаблонов'),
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
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Templates list on the left
                      Expanded(
                        flex: 1,
                        child: Card(
                          child: Padding(
                            padding: const EdgeInsets.all(8.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'Существующие шаблоны',
                                  style: TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Expanded(
                                  child: ListView.builder(
                                    itemCount: _templates.length,
                                    itemBuilder: (context, index) {
                                      final template = _templates[index];
                                      return Card(
                                        child: ListTile(
                                          title: Text(template.name),
                                          subtitle: Text(template.templateType),
                                          trailing: Row(
                                            mainAxisSize: MainAxisSize.min,
                                            children: [
                                              IconButton(
                                                icon: const Icon(Icons.edit, size: 18),
                                                onPressed: () => _editTemplate(template),
                                              ),
                                              IconButton(
                                                icon: const Icon(Icons.delete, size: 18),
                                                onPressed: () => _deleteTemplate(template.id),
                                              ),
                                            ],
                                          ),
                                          onTap: () => _editTemplate(template),
                                        ),
                                      );
                                    },
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 16),
                      // Editor on the right
                      Expanded(
                        flex: 2,
                        child: Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _isEditing ? 'Редактировать шаблон' : 'Создать новый шаблон',
                                  style: const TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                const SizedBox(height: 16),
                                
                                // Template name
                                TextField(
                                  key: _nameFieldKey,
                                  controller: _nameController,
                                  decoration: const InputDecoration(
                                    labelText: 'Название шаблона',
                                    border: OutlineInputBorder(),
                                  ),
                                ),
                                
                                const SizedBox(height: 16),
                                
                                // Template type dropdown
                                DropdownButtonFormField<String>(
                                  value: _selectedType,
                                  decoration: const InputDecoration(
                                    labelText: 'Тип шаблона',
                                    border: OutlineInputBorder(),
                                  ),
                                  items: _templateTypes
                                      .map((type) => DropdownMenuItem(
                                            value: type,
                                            child: Text(_getTypeDisplayName(type)),
                                          ))
                                      .toList(),
                                  onChanged: (String? newValue) {
                                    if (newValue != null) {
                                      setState(() {
                                        _selectedType = newValue;
                                      });
                                    }
                                  },
                                ),
                                
                                const SizedBox(height: 16),
                                
                                // Content editor (simplified text editor for now)
                                const Text(
                                  'Содержимое шаблона:',
                                  style: TextStyle(fontWeight: FontWeight.w600),
                                ),
                                const SizedBox(height: 8),
                                Expanded(
                                  child: Container(
                                    decoration: BoxDecoration(
                                      border: Border.all(color: Colors.grey),
                                      borderRadius: BorderRadius.circular(4),
                                    ),
                                    child: TextField(
                                      controller: _contentController,
                                      maxLines: null,
                                      expands: true,
                                      decoration: const InputDecoration(
                                        hintText: 'Введите содержимое шаблона...',
                                        border: InputBorder.none,
                                        contentPadding: EdgeInsets.all(8.0),
                                      ),
                                      keyboardType: TextInputType.multiline,
                                    ),
                                  ),
                                ),
                                
                                const SizedBox(height: 16),
                                
                                // Action buttons
                                Row(
                                  children: [
                                    ElevatedButton(
                                      onPressed: _saveTemplate,
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: Colors.blue,
                                        foregroundColor: Colors.white,
                                      ),
                                      child: Text(_isEditing ? 'Обновить' : 'Создать'),
                                    ),
                                    const SizedBox(width: 8),
                                    ElevatedButton(
                                      onPressed: _clearForm,
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: Colors.grey,
                                        foregroundColor: Colors.white,
                                      ),
                                      child: const Text('Очистить'),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
    );
  }

  String _getTypeDisplayName(String type) {
    switch (type) {
      case 'inventory_act':
        return 'Акт инвентаризации';
      case 'incoming_invoice':
        return 'Приходная накладная';
      case 'outgoing_invoice':
        return 'Расходная накладная';
      case 'receipt_note':
        return 'Приёмочный акт';
      case 'expense_note':
        return 'Расходный акт';
      default:
        return type;
    }
  }

  Future<void> _deleteTemplate(int templateId) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Подтверждение'),
        content: const Text('Вы уверены, что хотите удалить этот шаблон?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Отмена'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.of(context).pop(true),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Удалить'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      try {
        final response = await http.delete(
          Uri.parse('http://localhost:3000/api/templates/$templateId'),
          headers: {'Content-Type': 'application/json'},
        );

        if (response.statusCode == 200) {
          await _loadTemplates();
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Шаблон удален'),
              backgroundColor: Colors.green,
            ),
          );
        } else {
          throw Exception('Failed to delete template: ${response.statusCode}');
        }
      } catch (e) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Ошибка удаления шаблона: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _contentController.dispose();
    super.dispose();
  }
}

class TemplateDocument {
  final int id;
  final String name;
  final String templateType;
  final String content;

  TemplateDocument({
    required this.id,
    required this.name,
    required this.templateType,
    required this.content,
  });

  factory TemplateDocument.fromJson(Map<String, dynamic> json) {
    return TemplateDocument(
      id: json['id'],
      name: json['name'],
      templateType: json['templateType'],
      content: json['content'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'templateType': templateType,
      'content': content,
    };
  }
}