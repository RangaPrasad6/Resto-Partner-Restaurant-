import 'package:flutter/material.dart';
import '../../models/partner_models.dart';
import '../../theme/app_theme.dart';
import '../discounts_screen.dart';

class GrowthScreen extends StatelessWidget {
  const GrowthScreen({super.key, required this.store});

  final PartnerStore store;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surfaceLight,
      appBar: AppBar(
        backgroundColor: AppColors.navyBg,
        title: const Text(
          'Growth & Marketing',
          style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
        children: [
          _GrowthCard(
            icon: Icons.local_offer_rounded,
            color: AppColors.accentOrange,
            title: 'Discounts & Coupons',
            subtitle: 'Create flat or percentage offers to boost conversion.',
            cta: 'Manage Discounts',
            onTap: () => Navigator.of(context).push(
              MaterialPageRoute<void>(
                builder: (_) => DiscountsScreen(store: store),
              ),
            ),
          ),
          const SizedBox(height: 12),
          _GrowthCard(
            icon: Icons.campaign_rounded,
            color: const Color(0xFF7C3AED),
            title: 'Sponsored Ads',
            subtitle: 'Rank at the top of search results during lunch & dinner.',
            cta: 'Start Ad Campaign',
            onTap: () => _showSnack(context, 'Ads Campaign Builder opened'),
          ),
          const SizedBox(height: 12),
          _GrowthCard(
            icon: Icons.link_rounded,
            color: AppColors.navyBg,
            title: 'Grow with Smartlinks',
            subtitle: 'Share direct ordering links on Instagram & WhatsApp.',
            cta: 'Copy Smartlink',
            onTap: () => _showSnack(context, 'Smartlink copied to clipboard'),
          ),
          const SizedBox(height: 12),
          _GrowthCard(
            icon: Icons.support_agent_rounded,
            color: AppColors.successGreen,
            title: 'Growth Buddy',
            subtitle: 'Personalized AI tips to reduce cancellations & grow AOV.',
            cta: 'View Insights',
            onTap: () => _showSnack(context, 'Growth Buddy insights loaded'),
          ),
        ],
      ),
    );
  }

  void _showSnack(BuildContext context, String msg) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(msg), behavior: SnackBarBehavior.floating),
    );
  }
}

class _GrowthCard extends StatelessWidget {
  const _GrowthCard({
    required this.icon,
    required this.color,
    required this.title,
    required this.subtitle,
    required this.cta,
    required this.onTap,
  });

  final IconData icon;
  final Color color;
  final String title;
  final String subtitle;
  final String cta;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.cardWhite,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.borderLight),
      ),
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(icon, color: color, size: 26),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    color: AppColors.textDark,
                    fontSize: 15.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  subtitle,
                  style: const TextStyle(
                    color: AppColors.textMuted,
                    fontSize: 12.5,
                  ),
                ),
                const SizedBox(height: 8),
                GestureDetector(
                  onTap: onTap,
                  child: Text(
                    '$cta →',
                    style: TextStyle(
                      color: color,
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
