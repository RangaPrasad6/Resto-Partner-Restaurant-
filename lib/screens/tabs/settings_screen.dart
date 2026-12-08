import 'package:flutter/material.dart';
import '../../models/partner_models.dart';
import '../../theme/app_theme.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key, required this.store});

  final PartnerStore store;

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _orderSoundEnabled = true;
  bool _autoAcceptEnabled = false;

  @override
  Widget build(BuildContext context) {
    final brand = widget.store.activeBrand;
    return Scaffold(
      backgroundColor: AppColors.surfaceLight,
      appBar: AppBar(
        backgroundColor: AppColors.navyBg,
        title: const Text(
          'Settings',
          style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.cardWhite,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.borderLight),
            ),
            child: Row(
              children: [
                const CircleAvatar(
                  radius: 26,
                  backgroundColor: AppColors.navyBg,
                  child: Icon(
                    Icons.storefront_rounded,
                    color: AppColors.accentOrange,
                    size: 26,
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        brand.name,
                        style: const TextStyle(
                          color: AppColors.textDark,
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${brand.locationSummary} • ${brand.outletsCount} outlets',
                        style: const TextStyle(
                          color: AppColors.textMuted,
                          fontSize: 12.5,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Material(
            color: AppColors.cardWhite,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: const BorderSide(color: AppColors.borderLight),
            ),
            clipBehavior: Clip.antiAlias,
            child: Column(
              children: [
                SwitchListTile(
                  title: const Text(
                    'Order Alert Ringtone',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                  subtitle: const Text('Play loud chime on new incoming orders'),
                  value: _orderSoundEnabled,
                  activeThumbColor: AppColors.accentOrange,
                  onChanged: (v) => setState(() => _orderSoundEnabled = v),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text(
                    'Auto-Accept Orders',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                  subtitle: const Text('Automatically confirm incoming orders'),
                  value: _autoAcceptEnabled,
                  activeThumbColor: AppColors.accentOrange,
                  onChanged: (v) => setState(() => _autoAcceptEnabled = v),
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.support_rounded, color: AppColors.navyBg),
                  title: Text(
                    'Help & Partner Support',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                  trailing: Icon(Icons.chevron_right_rounded),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
