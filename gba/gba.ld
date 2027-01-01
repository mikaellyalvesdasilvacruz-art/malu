OUTPUT_ARCH(arm)
ENTRY(_start)
SECTIONS {
  .text 0x08000000 : { KEEP(*(.crt0)) *(.text*) *(.rodata*) . = ALIGN(4); }
  __data_lma = .;
  .data 0x03000000 : AT(__data_lma) { __data_start = .; *(.iwram*) *(.data*) . = ALIGN(4); __data_end = .; }
  .bss (NOLOAD) : { __bss_start = .; *(.bss*) *(COMMON) . = ALIGN(4); __bss_end = .; }
  .ewram 0x02000000 (NOLOAD) : { *(.ewram*) }
}
