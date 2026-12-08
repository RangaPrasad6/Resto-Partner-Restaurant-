import 'package:flutter/material.dart';
import '../models/partner_models.dart';
import '../theme/app_theme.dart';

class TakeSelfieScreen extends StatefulWidget {
  const TakeSelfieScreen({
    super.key,
    required this.store,
    this.bookingId,
  });

  final PartnerStore store;
  final String? bookingId;

  @override
  State<TakeSelfieScreen> createState() => _TakeSelfieScreenState();
}

class _TakeSelfieScreenState extends State<TakeSelfieScreen> {
  final Set<String> _checkedGear = {
    'Mobile',
    'Ear Phones / Head Set',
    'Flashoot T-shirt',
    'Power Bank',
    'Shoes',
  };

  bool _selfieCaptured = false;

  void _toggleGear(String item) {
    setState(() {
      if (_checkedGear.contains(item)) {
        _checkedGear.remove(item);
      } else {
        _checkedGear.add(item);
      }
    });
  }

  void _captureSelfie() {
    setState(() => _selfieCaptured = true);
    if (widget.bookingId != null) {
      widget.store.markSelfieVerified(widget.bookingId!);
    }
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Arrival selfie uploaded & verified!'),
        backgroundColor: AppColors.success,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bg,
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => Navigator.pop(context),
        ),
        centerTitle: false,
        title: const Text(
          'Hey! Partner upload\nan selfie from the\nshoot location',
          maxLines: 3,
          style: TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w600,
            height: 1.25,
          ),
        ),
        toolbarHeight: 76,
      ),
      body: Padding(
        padding: const EdgeInsets.fromLTRB(18, 8, 18, 24),
        child: Column(
          children: [
            Expanded(
              child: LayoutBuilder(
                builder: (context, constraints) {
                  return Stack(
                    alignment: Alignment.center,
                    children: [
                      // Dashed/subtle connector lines
                      CustomPaint(
                        size: Size(constraints.maxWidth, constraints.maxHeight),
                        painter: _CalloutLinesPainter(),
                      ),
                      // Stylized Flashoot Partner Figure
                      _PartnerFigureCard(verified: _selfieCaptured),
                      // 5 gear callout pills
                      Positioned(
                        left: 6,
                        top: constraints.maxHeight * 0.22,
                        child: _GearTag(
                          label: 'Mobile',
                          checked: _checkedGear.contains('Mobile'),
                          onTap: () => _toggleGear('Mobile'),
                        ),
                      ),
                      Positioned(
                        right: 6,
                        top: constraints.maxHeight * 0.14,
                        child: _GearTag(
                          label: 'Ear Phones /\nHead Set',
                          checked:
                              _checkedGear.contains('Ear Phones / Head Set'),
                          onTap: () => _toggleGear('Ear Phones / Head Set'),
                        ),
                      ),
                      Positioned(
                        left: 4,
                        top: constraints.maxHeight * 0.50,
                        child: _GearTag(
                          label: 'Flashoot T-shirt',
                          checked: _checkedGear.contains('Flashoot T-shirt'),
                          onTap: () => _toggleGear('Flashoot T-shirt'),
                        ),
                      ),
                      Positioned(
                        right: 6,
                        top: constraints.maxHeight * 0.56,
                        child: _GearTag(
                          label: 'Power Bank',
                          checked: _checkedGear.contains('Power Bank'),
                          onTap: () => _toggleGear('Power Bank'),
                        ),
                      ),
                      Positioned(
                        right: 14,
                        bottom: constraints.maxHeight * 0.10,
                        child: _GearTag(
                          label: 'Shoes',
                          checked: _checkedGear.contains('Shoes'),
                          onTap: () => _toggleGear('Shoes'),
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: _selfieCaptured
                      ? AppColors.success
                      : AppColors.crimson,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                onPressed: _captureSelfie,
                icon: Icon(
                  _selfieCaptured
                      ? Icons.check_circle_outline_rounded
                      : Icons.camera_alt_rounded,
                ),
                label: Text(
                  _selfieCaptured ? 'Selfie Verified' : 'Take a Selfie',
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _PartnerFigureCard extends StatelessWidget {
  const _PartnerFigureCard({required this.verified});

  final bool verified;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 150,
      padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: verified ? AppColors.success : AppColors.surfaceBorder,
          width: verified ? 1.8 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: (verified ? AppColors.success : AppColors.crimson)
                .withValues(alpha: 0.18),
            blurRadius: 28,
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Cap + Head
          Container(
            width: 58,
            height: 58,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: AppColors.surfaceElevated,
              border: Border.all(color: AppColors.crimson, width: 2),
            ),
            child: const Icon(
              Icons.face_retouching_natural_rounded,
              color: Colors.white,
              size: 32,
            ),
          ),
          const SizedBox(height: 10),
          // Flashoot T-shirt torso
          Container(
            width: 84,
            height: 76,
            decoration: BoxDecoration(
              color: const Color(0xFF1F1F24),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.surfaceBorder),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: const [
                Icon(Icons.bolt_rounded, color: AppColors.crimsonBright, size: 34),
                Text(
                  'FLASHOOT',
                  style: TextStyle(
                    color: Colors.white70,
                    fontSize: 8,
                    letterSpacing: 1.4,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          // Gear icons row (phone + power bank)
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: const [
              Icon(Icons.smartphone_rounded, color: Colors.white70, size: 18),
              SizedBox(width: 12),
              Icon(Icons.headphones_rounded, color: Colors.white70, size: 18),
              SizedBox(width: 12),
              Icon(
                Icons.battery_charging_full_rounded,
                color: Colors.white70,
                size: 18,
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _GearTag extends StatelessWidget {
  const _GearTag({
    required this.label,
    required this.checked,
    required this.onTap,
  });

  final String label;
  final bool checked;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: AppColors.surfaceElevated,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: checked ? AppColors.crimson : AppColors.surfaceBorder,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              checked
                  ? Icons.check_circle_rounded
                  : Icons.radio_button_unchecked,
              size: 13,
              color: checked ? AppColors.crimsonBright : AppColors.textMuted,
            ),
            const SizedBox(width: 5),
            Text(
              label,
              style: const TextStyle(
                color: AppColors.textPrimary,
                fontSize: 10,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CalloutLinesPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.surfaceBorder
      ..strokeWidth = 1.2
      ..style = PaintingStyle.stroke;

    final cx = size.width * 0.5;
    final cy = size.height * 0.48;

    final targets = [
      Offset(size.width * 0.22, size.height * 0.26),
      Offset(size.width * 0.78, size.height * 0.20),
      Offset(size.width * 0.24, size.height * 0.53),
      Offset(size.width * 0.78, size.height * 0.59),
      Offset(size.width * 0.75, size.height * 0.84),
    ];

    for (final t in targets) {
      canvas.drawLine(Offset(cx, cy), t, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
