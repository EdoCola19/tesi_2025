<?php

$finder = PhpCsFixer\Finder::create()->in(__DIR__.'/app')->in(__DIR__.'/routes')->in(__DIR__.'/database');

return (new PhpCsFixer\Config())
    ->setRiskyAllowed(true)
    ->setRules(['@PER-CS2.0' => true, 'array_syntax' => ['syntax' => 'short']])
    ->setFinder($finder);
