import 'package:flutter/material.dart';

void main() {
  runApp(const FinancasApp());
}

class FinancasApp extends StatelessWidget {
  const FinancasApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Finanças',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue.shade700),
        useMaterial3: true,
      ),
      home: const HomePage(),
    );
  }
}

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  int _selectedIndex = 0;

  static const List<Widget> _pages = <Widget>[
    Center(child: Text('Dashboard', style: TextStyle(fontSize: 18))),
    Center(child: Text('Receitas', style: TextStyle(fontSize: 18))),
    Center(child: Text('Despesas', style: TextStyle(fontSize: 18))),
    Center(child: Text('Metas', style: TextStyle(fontSize: 18))),
    Center(child: Text('Histórico', style: TextStyle(fontSize: 18))),
    Center(child: Text('Configurações', style: TextStyle(fontSize: 18))),
  ];

  static const List<BottomNavigationBarItem> _navItems = <BottomNavigationBarItem>[
    BottomNavigationBarItem(icon: Icon(Icons.dashboard), label: 'Dashboard'),
    BottomNavigationBarItem(icon: Icon(Icons.attach_money), label: 'Receitas'),
    BottomNavigationBarItem(icon: Icon(Icons.money_off), label: 'Despesas'),
    BottomNavigationBarItem(icon: Icon(Icons.flag), label: 'Metas'),
    BottomNavigationBarItem(icon: Icon(Icons.history), label: 'Histórico'),
    BottomNavigationBarItem(icon: Icon(Icons.settings), label: 'Config'),
  ];

  void _onItemTapped(int index) {
    setState(() {
      _selectedIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Finanças'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: _pages[_selectedIndex],
      ),
      bottomNavigationBar: BottomNavigationBar(
        items: _navItems,
        currentIndex: _selectedIndex,
        onTap: _onItemTapped,
        type: BottomNavigationBarType.fixed,
      ),
    );
  }
}
