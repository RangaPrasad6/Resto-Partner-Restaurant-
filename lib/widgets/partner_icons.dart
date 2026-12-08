import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class PartnerActionTile extends StatelessWidget {
  const PartnerActionTile({
    super.key,
    required this.id,
    required this.title,
    required this.onTap,
    this.isNew = false,
    this.isExpanded = false,
  });

  final String id;
  final String title;
  final VoidCallback onTap;
  final bool isNew;
  final bool isExpanded;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Stack(
            clipBehavior: Clip.none,
            children: [
              Container(
                width: 68,
                height: 68,
                decoration: BoxDecoration(
                  color: AppColors.tileBg,
                  borderRadius: BorderRadius.circular(18),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.14),
                      blurRadius: 8,
                      offset: const Offset(0, 3),
                    ),
                  ],
                ),
                child: Center(child: _buildTwoToneIcon()),
              ),
              if (isNew)
                Positioned(
                  top: -6,
                  right: -4,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.newBadgeAmber,
                      borderRadius: BorderRadius.circular(10),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.2),
                          blurRadius: 4,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: const Text(
                      'NEW',
                      style: TextStyle(
                        color: AppColors.blackCta,
                        fontSize: 9,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.4,
                      ),
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            id == 'see_all' && isExpanded ? 'Show Less' : title,
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              color: AppColors.textWhiteMuted,
              fontSize: 11.5,
              fontWeight: FontWeight.w500,
              height: 1.25,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTwoToneIcon() {
    switch (id) {
      case 'ratings':
        return Stack(
          alignment: Alignment.center,
          children: [
            const Icon(Icons.star_rounded, color: AppColors.creamIcon, size: 36),
            Positioned(
              right: 2,
              bottom: 2,
              child: Icon(
                Icons.star_half_rounded,
                color: AppColors.accentOrange,
                size: 16,
              ),
            ),
          ],
        );
      case 'menu':
        return Stack(
          alignment: Alignment.center,
          children: [
            Container(
              width: 30,
              height: 34,
              decoration: BoxDecoration(
                color: AppColors.creamIcon,
                borderRadius: BorderRadius.circular(5),
              ),
              child: const Center(
                child: Icon(
                  Icons.restaurant_menu_rounded,
                  color: AppColors.accentOrange,
                  size: 18,
                ),
              ),
            ),
            Positioned(
              left: 0,
              top: 4,
              bottom: 4,
              child: Container(
                width: 4,
                decoration: BoxDecoration(
                  color: AppColors.accentOrange,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
          ],
        );
      case 'discounts':
        return Stack(
          alignment: Alignment.center,
          children: [
            const Icon(
              Icons.verified_rounded,
              color: AppColors.creamIcon,
              size: 36,
            ),
            const Text(
              '%',
              style: TextStyle(
                color: AppColors.accentOrange,
                fontSize: 16,
                fontWeight: FontWeight.w900,
              ),
            ),
          ],
        );
      case 'payouts':
        return Stack(
          alignment: Alignment.center,
          children: [
            Container(
              width: 34,
              height: 26,
              decoration: BoxDecoration(
                color: AppColors.creamIcon,
                borderRadius: BorderRadius.circular(5),
              ),
            ),
            Positioned(
              right: -2,
              child: Container(
                width: 14,
                height: 11,
                decoration: BoxDecoration(
                  color: AppColors.accentOrange,
                  borderRadius: BorderRadius.circular(3),
                ),
                child: const Center(
                  child: CircleAvatar(
                    radius: 2,
                    backgroundColor: AppColors.creamIcon,
                  ),
                ),
              ),
            ),
          ],
        );
      case 'help':
        return Stack(
          alignment: Alignment.center,
          children: [
            const Icon(
              Icons.chat_bubble_rounded,
              color: AppColors.creamIcon,
              size: 32,
            ),
            const Positioned(
              top: 9,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  CircleAvatar(radius: 2, backgroundColor: AppColors.tileBg),
                  SizedBox(width: 3),
                  CircleAvatar(radius: 2, backgroundColor: AppColors.tileBg),
                  SizedBox(width: 3),
                  CircleAvatar(radius: 2, backgroundColor: AppColors.tileBg),
                ],
              ),
            ),
            Positioned(
              right: 1,
              bottom: 2,
              child: Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: AppColors.accentOrange,
                  shape: BoxShape.circle,
                ),
              ),
            ),
          ],
        );
      case 'past_orders':
        return const Icon(
          Icons.history_rounded,
          color: AppColors.creamIcon,
          size: 32,
        );
      case 'manage_outlets':
        return Container(
          width: 34,
          height: 34,
          decoration: const BoxDecoration(
            color: AppColors.creamIcon,
            shape: BoxShape.circle,
          ),
          child: const Icon(
            Icons.person_rounded,
            color: AppColors.accentOrange,
            size: 24,
          ),
        );
      case 'see_all':
        return Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 28,
              height: 4,
              decoration: BoxDecoration(
                color: AppColors.creamIcon,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 5),
            Container(
              width: 28,
              height: 4,
              decoration: BoxDecoration(
                color: AppColors.creamIcon,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 5),
            Container(
              width: 16,
              height: 4,
              decoration: BoxDecoration(
                color: AppColors.accentOrange,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ],
        );
      case 'ads':
        return const Icon(
          Icons.campaign_rounded,
          color: AppColors.accentOrange,
          size: 34,
        );
      case 'smartlinks':
        return const Icon(
          Icons.link_rounded,
          color: AppColors.creamIcon,
          size: 34,
        );
      case 'growth_buddy':
        return Container(
          width: 36,
          height: 36,
          decoration: const BoxDecoration(
            color: AppColors.creamIcon,
            shape: BoxShape.circle,
          ),
          child: const Icon(
            Icons.support_agent_rounded,
            color: AppColors.successGreen,
            size: 24,
          ),
        );
      case 'services':
        return const Icon(
          Icons.storefront_rounded,
          color: AppColors.creamIcon,
          size: 32,
        );
      case 'poc':
        return const Icon(
          Icons.location_on_rounded,
          color: AppColors.creamIcon,
          size: 32,
        );
      case 'learning':
        return const Icon(
          Icons.play_lesson_rounded,
          color: AppColors.creamIcon,
          size: 32,
        );
      case 'loans':
        return const Icon(
          Icons.currency_rupee_rounded,
          color: AppColors.accentOrange,
          size: 32,
        );
      default:
        return const Icon(
          Icons.apps_rounded,
          color: AppColors.creamIcon,
          size: 30,
        );
    }
  }
}
