import 'package:flutter/material.dart';
import '../services/api_service.dart';

class User {
  final int id;
  final String fullName;
  final String email;
  final String role;
  final String status;

  User({
    required this.id,
    required this.fullName,
    required this.email,
    required this.role,
    required this.status,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      fullName: json['fullName'],
      email: json['email'],
      role: json['role'],
      status: json['status'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'fullName': fullName,
      'email': email,
      'role': role,
      'status': status,
    };
  }
}

class UsersScreen extends StatefulWidget {
  const UsersScreen({Key? key}) : super(key: key);

  @override
  _UsersScreenState createState() => _UsersScreenState();
}

class _UsersScreenState extends State<UsersScreen> {
  final ApiService _apiService = ApiService();
  List<User> _users = [];
  bool _isLoading = true;
  String _error = '';

  // For the role dropdown
  final List<String> _roles = ['admin', 'operator', 'manager'];
  String _selectedRole = 'operator';

  // For form controls
  final TextEditingController _fullNameController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  bool _isEditing = false;
  int? _editingUserId;

  @override
  void initState() {
    super.initState();
    _loadUsers();
  }

  Future<void> _loadUsers() async {
    setState(() {
      _isLoading = true;
      _error = '';
    });

    try {
      final response = await _apiService.get('/api/users');
      if (response.statusCode == 200) {
        final List<dynamic> userData = response.data['data'] ?? response.data;
        setState(() {
          _users = userData.map((json) => User.fromJson(json)).toList();
          _isLoading = false;
        });
      } else {
        setState(() {
          _error = 'Failed to load users: ${response.statusCode}';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        _error = 'Error loading users: $e';
        _isLoading = false;
      });
    }
  }

  Future<void> _createUser() async {
    final user = {
      'fullName': _fullNameController.text,
      'email': _emailController.text,
      'role': _selectedRole,
      'status': 'active',
    };

    try {
      final response = await _apiService.post('/api/users', user);
      if (response.statusCode == 201) {
        setState(() {
          _users.add(User.fromJson(response.data));
        });
        _resetForm();
        _showMessage('User created successfully', Colors.green);
      } else {
        _showMessage('Failed to create user', Colors.red);
      }
    } catch (e) {
      _showMessage('Error creating user: $e', Colors.red);
    }
  }

  Future<void> _editUser() async {
    if (_editingUserId == null) return;

    final user = {
      'fullName': _fullNameController.text,
      'email': _emailController.text,
      'role': _selectedRole,
      'status': 'active', // Could make this editable too
    };

    try {
      final response = await _apiService.put('/api/users/${_editingUserId}', user);
      if (response.statusCode == 200) {
        setState(() {
          // Update the user in the list
          final index = _users.indexWhere((u) => u.id == _editingUserId);
          if (index != -1) {
            _users[index] = User.fromJson(response.data);
          }
        });
        _resetForm();
        _showMessage('User updated successfully', Colors.green);
      } else {
        _showMessage('Failed to update user', Colors.red);
      }
    } catch (e) {
      _showMessage('Error updating user: $e', Colors.red);
    }
  }

  Future<void> _deleteUser(int userId) async {
    try {
      final response = await _apiService.delete('/api/users/$userId');
      if (response.statusCode == 200) {
        setState(() {
          _users.removeWhere((u) => u.id == userId);
        });
        _showMessage('User deleted successfully', Colors.green);
      } else {
        _showMessage('Failed to delete user', Colors.red);
      }
    } catch (e) {
      _showMessage('Error deleting user: $e', Colors.red);
    }
  }

  void _resetForm() {
    _fullNameController.clear();
    _emailController.clear();
    _selectedRole = 'operator';
    setState(() {
      _isEditing = false;
      _editingUserId = null;
    });
  }

  void _showMessage(String message, Color color) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: color,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Пользователи'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error.isNotEmpty
              ? Center(child: Text(_error))
              : Column(
                  children: [
                    // Form for creating/editing users
                    Card(
                      margin: const EdgeInsets.all(16),
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          children: [
                            Text(
                              _isEditing ? 'Редактировать пользователя' : 'Создать пользователя',
                              style: Theme.of(context).textTheme.headlineSmall,
                            ),
                            const SizedBox(height: 16),
                            
                            TextField(
                              controller: _fullNameController,
                              decoration: const InputDecoration(
                                labelText: 'ФИО',
                                border: OutlineInputBorder(),
                              ),
                            ),
                            
                            const SizedBox(height: 16),
                            
                            TextField(
                              controller: _emailController,
                              decoration: const InputDecoration(
                                labelText: 'Email',
                                border: OutlineInputBorder(),
                              ),
                            ),
                            
                            const SizedBox(height: 16),
                            
                            DropdownButtonFormField<String>(
                              value: _selectedRole,
                              decoration: const InputDecoration(
                                labelText: 'Роль',
                                border: OutlineInputBorder(),
                              ),
                              items: _roles.map((role) {
                                return DropdownMenuItem(
                                  value: role,
                                  child: Text(_formatRoleName(role)),
                                );
                              }).toList(),
                              onChanged: (String? newValue) {
                                setState(() {
                                  if (newValue != null) {
                                    _selectedRole = newValue;
                                  }
                                });
                              },
                            ),
                            
                            const SizedBox(height: 16),
                            
                            Row(
                              children: [
                                ElevatedButton(
                                  onPressed: _isEditing ? _editUser : _createUser,
                                  child: Text(_isEditing ? 'Обновить' : 'Создать'),
                                ),
                                const SizedBox(width: 8),
                                if (_isEditing)
                                  ElevatedButton(
                                    onPressed: _resetForm,
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: Colors.grey,
                                    ),
                                    child: const Text('Отмена'),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                    
                    // Users table
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: DataTable(
                          columns: const [
                            DataColumn(label: Text('ФИО')),
                            DataColumn(label: Text('Email')),
                            DataColumn(label: Text('Роль')),
                            DataColumn(label: Text('Статус')),
                            DataColumn(label: Text('Действия')),
                          ],
                          rows: _users.map((user) {
                            return DataRow(
                              cells: [
                                DataCell(Text(user.fullName)),
                                DataCell(Text(user.email)),
                                DataCell(Text(_formatRoleName(user.role))),
                                DataCell(Text(
                                  user.status,
                                  style: TextStyle(
                                    color: user.status == 'active' 
                                        ? Colors.green 
                                        : Colors.red,
                                    fontWeight: FontWeight.bold,
                                  ),
                                )),
                                DataCell(
                                  Row(
                                    children: [
                                      IconButton(
                                        icon: const Icon(Icons.edit, color: Colors.blue),
                                        onPressed: () {
                                          _fullNameController.text = user.fullName;
                                          _emailController.text = user.email;
                                          setState(() {
                                            _selectedRole = user.role;
                                            _isEditing = true;
                                            _editingUserId = user.id;
                                          });
                                        },
                                      ),
                                      IconButton(
                                        icon: const Icon(Icons.delete, color: Colors.red),
                                        onPressed: () {
                                          _deleteUser(user.id);
                                        },
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            );
                          }).toList(),
                        ),
                      ),
                    ),
                  ],
                ),
    );
  }

  String _formatRoleName(String role) {
    switch (role) {
      case 'admin':
        return 'Администратор';
      case 'operator':
        return 'Оператор';
      case 'manager':
        return 'Менеджер';
      default:
        return role;
    }
  }

  @override
  void dispose() {
    _fullNameController.dispose();
    _emailController.dispose();
    super.dispose();
  }
}