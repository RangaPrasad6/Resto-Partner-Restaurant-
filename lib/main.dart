import 'package:flutter/material.dart';
import 'models/partner_models.dart';
import 'screens/home_screen.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const FlashootPartnerApp());
}

class FlashootPartnerApp extends StatefulWidget {
  const FlashootPartnerApp({super.key});

  @override
  State<FlashootPartnerApp> createState() => _FlashootPartnerAppState();
}

class _FlashootPartnerAppState extends State<FlashootPartnerApp> {
  final PartnerStore _store = PartnerStore();

  @override
  void dispose() {
    _store.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flashoot Partner',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.darkTheme,
      home: HomeScreen(store: _store),
    );
  }
}
