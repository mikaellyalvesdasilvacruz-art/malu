    .section .crt0,"ax"
    .arm
    .global _start
_start:
    b inicio
    .space 188              @ cabeçalho, preenchido pelo header.py
inicio:
    msr cpsr_c, #0x12
    ldr sp, =0x03007FA0
    msr cpsr_c, #0x1F
    ldr sp, =0x03007F00
    ldr r0, =__data_lma
    ldr r1, =__data_start
    ldr r2, =__data_end
1:  cmp r1, r2
    ldrlt r3, [r0], #4
    strlt r3, [r1], #4
    blt 1b
    ldr r1, =__bss_start
    ldr r2, =__bss_end
    mov r3, #0
2:  cmp r1, r2
    strlt r3, [r1], #4
    blt 2b
    ldr r0, =main
    mov lr, pc
    bx r0
3:  b 3b
