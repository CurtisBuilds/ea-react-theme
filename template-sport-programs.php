<?php
/**
 * Template Name: EA Sport Programs (sport + town)
 * Template Post Type: page
 *
 * One template for any sport that has no site of its own (tennis, soccer, …).
 *   /tennis/            → hub: every tennis program, grouped by town
 *   /tennis/innisfil/   → town page: tennis programs in Innisfil, plus "More in Innisfil"
 * The sport comes from the hub page's slug (tennis, soccer, volleyball → vball);
 * the town from the child page's slug. Add a sport or town by adding a page —
 * no code change. The page excerpt is the meta description.
 */
get_header(); ?>

<?php
$ea_sp_id     = get_queried_object_id();
$ea_sp_parent = (int) wp_get_post_parent_id( $ea_sp_id );
$ea_sp_hub_id = $ea_sp_parent ? $ea_sp_parent : $ea_sp_id;
$ea_sp_slug   = get_post_field( 'post_name', $ea_sp_hub_id );
$ea_sp_sport  = function_exists( 'ea_app_signup_sport_code' ) ? ea_app_signup_sport_code( $ea_sp_slug ) : '';
if ( '' === $ea_sp_sport ) {
    $ea_sp_sport = sanitize_key( $ea_sp_slug );
}
$ea_sp_town  = $ea_sp_parent ? get_post_field( 'post_name', $ea_sp_id ) : '';
$ea_sp_towns = array();
foreach ( get_pages( array( 'parent' => $ea_sp_hub_id, 'post_status' => 'publish' ) ) as $ea_sp_child ) {
    $ea_sp_towns[ $ea_sp_child->post_name ] = get_permalink( $ea_sp_child );
}
?>
<main id="ea-react-root" class="ea-react-root" data-page="sportPrograms"
    data-sport="<?php echo esc_attr( $ea_sp_sport ); ?>"
    data-town="<?php echo esc_attr( $ea_sp_town ); ?>"
    data-hub-url="<?php echo esc_url( get_permalink( $ea_sp_hub_id ) ); ?>"
    data-towns="<?php echo esc_attr( wp_json_encode( $ea_sp_towns ) ); ?>">
    <noscript>
        <p><?php esc_html_e( 'This site requires JavaScript to display. Please enable JavaScript in your browser.', 'ea-react-theme' ); ?></p>
    </noscript>
</main>

<?php get_footer(); ?>
