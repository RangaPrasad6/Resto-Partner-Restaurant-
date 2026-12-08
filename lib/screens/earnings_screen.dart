import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import '../models/partner_models.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';
import 'bookings_screen.dart';
import 'take_selfie_screen.dart';

class EarningsScreen extends StatelessWidget {
  const EarningsScreen({super.key, required this.store});

  final PartnerStore store;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final snapshot = store.currentEarningsSnapshot;
        final recent = store.bookings.skip(2).take(2).toList();

        return Scaffold(
          backgroundColor: AppColors.bg,
          appBar: AppBar(
            leading: IconButton(
              icon: const Icon(Icons.chevron_left_rounded, size: 28),
              onPressed: () => Navigator.pop(context),
            ),
            title: const Text('My Earnings'),
          ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(18, 8, 18, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Period selector
                Row(
                  children: [
                    _PeriodChip(
                      label: 'Daily',
                      selected: store.earningsPeriod == EarningsPeriod.daily,
                      onTap: () => store.setEarningsPeriod(EarningsPeriod.daily),
                    ),
                    const SizedBox(width: 8),
                    _PeriodChip(
                      label: 'Weekly',
                      selected: store.earningsPeriod == EarningsPeriod.weekly,
                      onTap: () =>
                          store.setEarningsPeriod(EarningsPeriod.weekly),
                    ),
                    const SizedBox(width: 8),
                    _PeriodChip(
                      label: 'Monthly',
                      selected: store.earningsPeriod == EarningsPeriod.monthly,
                      onTap: () =>
                          store.setEarningsPeriod(EarningsPeriod.monthly),
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                Text(
                  snapshot.label,
                  style: const TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 12,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '₹${snapshot.amount.toStringAsFixed(2)}',
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontSize: 28,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 12),
                // Line chart
                SizedBox(
                  height: 145,
                  width: double.infinity,
                  child: CustomPaint(
                    painter: _EarningsLineChartPainter(
                      points: snapshot.series,
                      activeIndex: snapshot.activeIndex,
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                // Day labels row
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: List.generate(snapshot.xLabels.length, (i) {
                    final active = i == snapshot.activeIndex;
                    return GestureDetector(
                      onTap: () => store.selectEarningsDay(i),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: active
                              ? AppColors.crimson
                              : AppColors.surface,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: active
                                ? AppColors.crimson
                                : AppColors.surfaceBorder,
                          ),
                        ),
                        child: Text(
                          snapshot.xLabels[i],
                          style: TextStyle(
                            color: active
                                ? Colors.white
                                : AppColors.textSecondary,
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    );
                  }),
                ),
                const SizedBox(height: 18),
                // Two stat cards
                Row(
                  children: [
                    Expanded(
                      child: _StatCard(
                        label: 'Total Bookings',
                        value: snapshot.totalBookings.toString().padLeft(
                          2,
                          '0',
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _StatCard(
                        label: 'Cancelled Shoots',
                        value: snapshot.cancelledShoots.toString().padLeft(
                          2,
                          '0',
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Recent Shoots',
                      style: TextStyle(
                        color: AppColors.textPrimary,
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    GestureDetector(
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute<void>(
                          builder: (_) => BookingsScreen(store: store),
                        ),
                      ),
                      child: const Text(
                        'See All',
                        style: TextStyle(
                          color: AppColors.crimsonBright,
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                for (final b in recent)
                  BookingCard(
                    booking: b,
                    onViewDetails: () => showBookingDetailsSheet(
                      context: context,
                      booking: b,
                      onTakeSelfie: () => Navigator.push(
                        context,
                        MaterialPageRoute<void>(
                          builder: (_) => TakeSelfieScreen(
                            store: store,
                            bookingId: b.id,
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _PeriodChip extends StatelessWidget {
  const _PeriodChip({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          height: 36,
          decoration: BoxDecoration(
            color: selected ? AppColors.crimson : AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: selected ? AppColors.crimson : AppColors.surfaceBorder,
            ),
          ),
          alignment: Alignment.center,
          child: Text(
            label,
            style: TextStyle(
              color: selected ? Colors.white : AppColors.textSecondary,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.surfaceBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              color: AppColors.textSecondary,
              fontSize: 12,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: const TextStyle(
              color: AppColors.textPrimary,
              fontSize: 22,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

class _EarningsLineChartPainter extends CustomPainter {
  _EarningsLineChartPainter({
    required this.points,
    required this.activeIndex,
  });

  final List<double> points;
  final int activeIndex;

  @override
  void paint(Canvas canvas, Size size) {
    if (points.length < 2) return;

    final stepX = size.width / (points.length - 1);
    final offsets = List<Offset>.generate(points.length, (i) {
      final x = i * stepX;
      final y = size.height - (points[i].clamp(0.05, 0.95) * (size.height - 24)) - 12;
      return Offset(x, y);
    });

    final linePath = Path()..moveTo(offsets.first.dx, offsets.first.dy);
    for (var i = 0; i < offsets.length - 1; i++) {
      final p0 = offsets[i];
      final p1 = offsets[i + 1];
      final midX = (p0.dx + p1.dx) / 2;
      linePath.cubicTo(midX, p0.dy, midX, p1.dy, p1.dx, p1.dy);
    }

    final fillPath = Path.from(linePath)
      ..lineTo(offsets.last.dx, size.height)
      ..lineTo(offsets.first.dx, size.height)
      ..close();

    final fillPaint = Paint()
      ..shader = ui.Gradient.linear(
        Offset(0, 0),
        Offset(0, size.height),
        [
          AppColors.crimson.withValues(alpha: 0.35),
          AppColors.crimson.withValues(alpha: 0.0),
        ],
      );
    canvas.drawPath(fillPath, fillPaint);

    final glowPaint = Paint()
      ..color = AppColors.crimson.withValues(alpha: 0.45)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 6
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6);
    canvas.drawPath(linePath, glowPaint);

    final linePaint = Paint()
      ..color = AppColors.crimsonBright
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.6
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(linePath, linePaint);

    final active = offsets[activeIndex.clamp(0, offsets.length - 1)];
    canvas.drawCircle(
      active,
      10,
      Paint()..color = AppColors.crimson.withValues(alpha: 0.3),
    );
    canvas.drawCircle(active, 5.5, Paint()..color = AppColors.crimsonBright);
    canvas.drawCircle(active, 2.5, Paint()..color = Colors.white);
  }

  @override
  bool shouldRepaint(covariant _EarningsLineChartPainter oldDelegate) =>
      oldDelegate.points != points || oldDelegate.activeIndex != activeIndex;
}
