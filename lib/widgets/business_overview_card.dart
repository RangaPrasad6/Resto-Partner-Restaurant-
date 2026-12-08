import 'package:flutter/material.dart';
import '../models/partner_models.dart';
import '../theme/app_theme.dart';

class BusinessOverviewCard extends StatelessWidget {
  const BusinessOverviewCard({
    super.key,
    required this.brand,
    required this.selectedTab,
    required this.dateFilter,
    required this.onTabChanged,
    required this.onDateFilterTap,
    required this.onSeeDetails,
  });

  final BrandProfile brand;
  final BusinessTab selectedTab;
  final DateFilter dateFilter;
  final ValueChanged<BusinessTab> onTabChanged;
  final VoidCallback onDateFilterTap;
  final VoidCallback onSeeDetails;

  @override
  Widget build(BuildContext context) {
    final mult = dateFilter.multiplier;
    final salesVal = (brand.salesAmount * mult).round();
    final salesOrd = (brand.salesOrders * mult).round();
    final cancelVal = (brand.cancellationsAmount * mult).round();
    final cancelOrd = (brand.cancellationsOrders * mult).round();

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.cardWhite,
        borderRadius: BorderRadius.circular(22),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.16),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header row: Business + TODAY calendar button
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Business',
                    style: TextStyle(
                      color: AppColors.textDark,
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    brand.name,
                    style: const TextStyle(
                      color: AppColors.textMuted,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
              InkWell(
                onTap: onDateFilterTap,
                borderRadius: BorderRadius.circular(8),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 6,
                    vertical: 4,
                  ),
                  child: Row(
                    children: [
                      Text(
                        dateFilter.label,
                        style: const TextStyle(
                          color: AppColors.accentOrangeBright,
                          fontSize: 12.5,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.4,
                        ),
                      ),
                      const SizedBox(width: 6),
                      const Icon(
                        Icons.calendar_today_outlined,
                        color: AppColors.accentOrangeBright,
                        size: 16,
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),

          // Segmented filter pills: Sales | Feedback | Customers
          Row(
            children: [
              _SegmentPill(
                label: 'Sales',
                isSelected: selectedTab == BusinessTab.sales,
                onTap: () => onTabChanged(BusinessTab.sales),
              ),
              const SizedBox(width: 10),
              _SegmentPill(
                label: 'Feedback',
                isSelected: selectedTab == BusinessTab.feedback,
                onTap: () => onTabChanged(BusinessTab.feedback),
              ),
              const SizedBox(width: 10),
              _SegmentPill(
                label: 'Customers',
                isSelected: selectedTab == BusinessTab.customers,
                onTap: () => onTabChanged(BusinessTab.customers),
              ),
            ],
          ),
          const SizedBox(height: 22),

          // Metrics row with dotted vertical divider
          IntrinsicHeight(
            child: Row(
              children: [
                Expanded(
                  child: _buildLeftMetric(salesVal, salesOrd, mult),
                ),
                const _DottedVerticalDivider(),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.only(left: 16),
                    child: _buildRightMetric(cancelVal, cancelOrd, mult),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 22),

          // Black CTA Button: See business details ->
          SizedBox(
            width: double.infinity,
            height: 52,
            child: ElevatedButton(
              onPressed: onSeeDetails,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.blackCta,
                foregroundColor: AppColors.textWhite,
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'See business details',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  Icon(Icons.arrow_forward_rounded, size: 22),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLeftMetric(int salesVal, int salesOrd, double mult) {
    switch (selectedTab) {
      case BusinessTab.sales:
        return _MetricColumn(
          label: 'Sales',
          value: PartnerStore.formatInr(salesVal),
          sublabel: '$salesOrd Orders',
        );
      case BusinessTab.feedback:
        return _MetricColumn(
          label: 'Avg Rating',
          value: '${brand.avgRating} ★',
          sublabel: '${(brand.totalReviews * mult / 10).round()} Reviews',
        );
      case BusinessTab.customers:
        return _MetricColumn(
          label: 'Repeat Customers',
          value: '${(brand.repeatCustomers * mult).round()}',
          sublabel: '60% of total orders',
        );
    }
  }

  Widget _buildRightMetric(int cancelVal, int cancelOrd, double mult) {
    switch (selectedTab) {
      case BusinessTab.sales:
        return _MetricColumn(
          label: 'Cancellations',
          value: PartnerStore.formatInr(cancelVal),
          sublabel: '$cancelOrd Orders',
        );
      case BusinessTab.feedback:
        return _MetricColumn(
          label: 'Complaints',
          value: '${(4 * mult).round()}',
          sublabel: '0.8% order issue rate',
        );
      case BusinessTab.customers:
        return _MetricColumn(
          label: 'New Customers',
          value: '${(brand.newCustomers * mult).round()}',
          sublabel: 'First-time buyers',
        );
    }
  }
}

class _SegmentPill extends StatelessWidget {
  const _SegmentPill({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.blackCta : AppColors.cardWhite,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(
            color: isSelected ? AppColors.blackCta : AppColors.borderLight,
          ),
          boxShadow: isSelected
              ? []
              : [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.04),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppColors.textWhite : AppColors.textDark,
            fontSize: 13,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}

class _MetricColumn extends StatelessWidget {
  const _MetricColumn({
    required this.label,
    required this.value,
    required this.sublabel,
  });

  final String label;
  final String value;
  final String sublabel;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            color: AppColors.textMuted,
            fontSize: 13,
            fontWeight: FontWeight.w500,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          value,
          style: const TextStyle(
            color: AppColors.textDark,
            fontSize: 23,
            fontWeight: FontWeight.w800,
            letterSpacing: -0.5,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          sublabel,
          style: const TextStyle(
            color: AppColors.textMuted,
            fontSize: 12.5,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }
}

class _DottedVerticalDivider extends StatelessWidget {
  const _DottedVerticalDivider();

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: const Size(1, double.infinity),
      painter: _DottedLinePainter(),
    );
  }
}

class _DottedLinePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.borderLight
      ..strokeWidth = 1.2;
    const dashHeight = 4.0;
    const dashSpace = 4.0;
    double startY = 4;
    while (startY < size.height - 4) {
      canvas.drawLine(
        Offset(0, startY),
        Offset(0, startY + dashHeight),
        paint,
      );
      startY += dashHeight + dashSpace;
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
